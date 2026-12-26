import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, CheckCircle2, Info, KeyRound } from 'lucide-react';
import { authService } from '../../services/authService';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState('identify');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('123456');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFindAccount = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.requestPasswordReset(identifier);
      setStep('verify');
    } catch (err) {
      setError(t(err.message || 'auth.errors.accountNotFound'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp.trim())) {
      setError(t('auth.validation.otpInvalid'));
      return;
    }
    if (newPassword.length < 8) {
      setError(t('auth.validation.passwordMin'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('auth.validation.passwordMatch'));
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({ identifier, newPassword });
      setStep('success');
      toast.success(t('auth.resetSuccessTitle'));
    } catch (err) {
      setError(t(err.message || 'common.errorTitle'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {step === 'identify' && (
        <>
          <div className="mb-7">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-6 bg-accent" aria-hidden="true" />
              <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
                Account recovery · Step 01 of 02
              </span>
            </div>
            <h1 className="mt-4 font-display text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-ink">
              {t('auth.forgotTitle')}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{t('auth.forgotSubtitle')}</p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleFindAccount} className="space-y-4">
            <Input
              label={t('auth.identifierLabel')}
              placeholder={t('auth.identifierPlaceholder')}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" size="lg" loading={loading}>
              <KeyRound className="h-3.5 w-3.5" />
              {t('auth.sendCodeBtn')}
            </Button>
          </form>

          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-1.5 border-t border-line pt-5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
          >
            {t('auth.loginLink')}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </>
      )}

      {step === 'verify' && (
        <>
          <div className="mb-6">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-6 bg-accent" aria-hidden="true" />
              <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
                Account recovery · Step 02 of 02
              </span>
            </div>
            <h1 className="mt-4 font-display text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-ink">
              {t('auth.otpTitle')}
            </h1>
          </div>

          <div className="mb-5 flex items-start gap-2.5 border border-amber-200/80 bg-amber-50/70 p-3.5 text-[11.5px] leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('auth.otpBanner')}</span>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label={t('auth.otpLabel')}
              maxLength={6}
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              className="font-mono tracking-[0.4em]"
            />
            <Input
              label={t('auth.newPasswordLabel')}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label={t('auth.confirmPasswordLabel')}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {t('auth.resetPasswordBtn')}
            </Button>
          </form>
        </>
      )}

      {step === 'success' && (
        <div className="border border-line bg-surface">
          <div className="border-b border-line bg-raised px-6 py-3">
            <p className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
              Recovery complete
            </p>
          </div>
          <div className="p-6 text-center sm:p-8">
            <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <h2 className="font-display text-[26px] font-normal leading-tight text-ink">
              {t('auth.resetSuccessTitle')}
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              {t('auth.resetSuccessDesc')}
            </p>
            <Link to="/login" className="mt-6 block">
              <Button className="w-full" size="lg">
                {t('auth.goToLogin')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
