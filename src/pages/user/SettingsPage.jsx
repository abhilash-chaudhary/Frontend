import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Download, KeyRound, LogOut, Shield, Trash2, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LanguageSwitcher } from '../../components/layout/LanguageSwitcher';
import { ThemeSwitcher } from '../../components/layout/ThemeSwitcher';
import { PageHeader } from '../../components/common/PageHeader';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';

function PrefToggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 py-2.5 text-[12px] leading-relaxed text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-0.5 h-3.5 w-3.5 rounded-[2px] border-line text-brand focus:ring-brand/25"
      />
      <span>{label}</span>
    </label>
  );
}

export function SettingsPage() {
  const { t } = useTranslation();
  const { user, updateAccount, deleteAccount, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [tab, setTab] = useState('account');
  const [contact, setContact] = useState({
    email: user?.email || '',
    mobile: user?.mobile || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    profileAlerts: true,
    analyticsConsent: true,
    localConsent: true,
  });
  const [deleteDialog, setDeleteDialog] = useState(false);

  const handleUpdateContact = async (e) => {
    e.preventDefault();
    try {
      await updateAccount(contact);
      toast.success(t('common.save'));
    } catch (err) {
      toast.error(t(err.message || 'common.errorTitle'));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) {
      toast.error(t('auth.validation.passwordMin'));
      return;
    }
    if (passwords.newPassword !== passwords.confirmNewPassword) {
      toast.error(t('auth.validation.passwordMatch'));
      return;
    }
    try {
      await updateAccount({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      toast.success(t('auth.resetSuccessTitle'));
    } catch (err) {
      toast.error(t(err.message || 'auth.errors.wrongCurrentPassword'));
    }
  };

  const handleDownloadData = () => {
    const payload = {
      userId: user?.userId,
      name: user?.name,
      email: user?.email,
      mobile: user?.mobile,
      profile: user?.profile,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jansetu-data-${user?.userId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    setDeleteDialog(false);
    navigate('/');
  };

  const tabs = [
    { id: 'account', label: t('settings.accountTab'), icon: User },
    { id: 'preferences', label: t('settings.preferencesTab'), icon: KeyRound },
    { id: 'privacy', label: t('settings.privacyTab'), icon: Shield },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Account settings"
        title={t('settings.title')}
        description={t('settings.subtitle')}
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Vertical tabs */}
        <nav className="lg:col-span-3" aria-label="Settings sections">
          <div className="flex overflow-x-auto border-b border-line lg:flex-col lg:border-b-0 lg:border-l lg:border-line">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-pressed={active}
                  className={`-mb-px inline-flex shrink-0 items-center gap-2.5 border-b-2 px-4 py-3 text-left font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors lg:mb-0 lg:border-b-0 lg:border-l-2 lg:px-4 lg:py-3.5 ${
                    active
                      ? 'border-brand text-ink lg:bg-raised/60'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="lg:col-span-9">
          {tab === 'account' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-surface px-5 py-4">
                <div>
                  <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                    {t('settings.userIdLabel')}
                  </p>
                  <p className="mt-1 font-mono text-[14px] font-medium tracking-[0.08em] text-ink">
                    {user?.userId}
                  </p>
                </div>
                <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.08em] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Verified session
                </span>
              </div>

              <form onSubmit={handleUpdateContact} className="border border-line bg-surface">
                <div className="border-b border-line px-5 py-3.5">
                  <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    {t('settings.updateContactTitle')}
                  </h2>
                </div>
                <div className="space-y-4 p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label={t('auth.emailLabel')}
                      type="email"
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    />
                    <Input
                      label={t('auth.mobileLabel')}
                      value={contact.mobile}
                      maxLength={10}
                      onChange={(e) => setContact({ ...contact, mobile: e.target.value })}
                    />
                  </div>
                  <Button type="submit" size="sm">
                    {t('common.save')}
                  </Button>
                </div>
              </form>

              <form onSubmit={handleChangePassword} className="border border-line bg-surface">
                <div className="border-b border-line px-5 py-3.5">
                  <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    {t('settings.changePasswordTitle')}
                  </h2>
                </div>
                <div className="space-y-4 p-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Input
                      label={t('settings.currentPassword')}
                      type="password"
                      value={passwords.currentPassword}
                      onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                    />
                    <Input
                      label={t('settings.newPassword')}
                      type="password"
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    />
                    <Input
                      label={t('settings.confirmNewPassword')}
                      type="password"
                      value={passwords.confirmNewPassword}
                      onChange={(e) => setPasswords({ ...passwords, confirmNewPassword: e.target.value })}
                    />
                  </div>
                  <Button type="submit" size="sm" variant="secondary">
                    {t('settings.changePasswordTitle')}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {tab === 'preferences' && (
            <div className="border border-line bg-surface">
              <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    {t('settings.languagePref')}
                  </h3>
                  <p className="mt-1 text-[11px] text-muted">Portal display language</p>
                </div>
                <LanguageSwitcher />
              </div>

              <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    {t('settings.themePref')}
                  </h3>
                  <p className="mt-1 text-[11px] text-muted">
                    {theme === 'dark' ? t('common.darkMode') : t('common.lightMode')}
                  </p>
                </div>
                <ThemeSwitcher />
              </div>

              <div className="px-5 py-4">
                <h3 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                  {t('settings.notifPref')}
                </h3>
                <div className="mt-2 divide-y divide-line">
                  <PrefToggle
                    checked={prefs.emailAlerts}
                    onChange={(e) => setPrefs({ ...prefs, emailAlerts: e.target.checked })}
                    label={t('settings.emailAlerts')}
                  />
                  <PrefToggle
                    checked={prefs.profileAlerts}
                    onChange={(e) => setPrefs({ ...prefs, profileAlerts: e.target.checked })}
                    label={t('settings.profileAlerts')}
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-5">
              <div className="border border-line bg-surface">
                <div className="border-b border-line px-5 py-3.5">
                  <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    Consent & visibility
                  </h2>
                </div>
                <div className="divide-y divide-line px-5">
                  <PrefToggle
                    checked={prefs.analyticsConsent}
                    onChange={(e) => setPrefs({ ...prefs, analyticsConsent: e.target.checked })}
                    label={t('settings.privacyVisibility')}
                  />
                  <PrefToggle
                    checked={prefs.localConsent}
                    onChange={(e) => setPrefs({ ...prefs, localConsent: e.target.checked })}
                    label={t('settings.consentLabel')}
                  />
                </div>
              </div>

              <div className="border border-line bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                  <div>
                    <h3 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                      {t('settings.sessionInfo')}
                    </h3>
                    <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
                      Role: {user?.role} · Active citizen session
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5 p-5">
                  <Button variant="outline" size="sm" onClick={handleDownloadData}>
                    <Download className="h-3.5 w-3.5" />
                    {t('settings.downloadDataBtn')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t('nav.logout')}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteDialog(true)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    {t('settings.deleteAccountBtn')}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmationDialog
        isOpen={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDeleteAccount}
        title={t('settings.deleteConfirmTitle')}
        description={t('settings.deleteConfirmDesc')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
      />
    </div>
  );
}
