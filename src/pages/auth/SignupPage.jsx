import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { evaluatePasswordStrength } from '../../utils/formatters';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export function SignupPage() {
  const { t } = useTranslation();
  const { signup, loading } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('form');
  const [pendingPayload, setPendingPayload] = useState(null);
  const [otpCode, setOtpCode] = useState('123456');
  const [otpError, setOtpError] = useState('');
  const [createdUser, setCreatedUser] = useState(null);
  const [serverError, setServerError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const schema = z
    .object({
      name: z.string().trim().min(2, t('auth.validation.nameRequired')),
      email: z.string().email(t('auth.validation.emailInvalid')),
      mobile: z.string().regex(/^[6-9]\d{9}$/, t('auth.validation.mobileInvalid')),
      password: z.string().min(8, t('auth.validation.passwordMin')),
      confirmPassword: z.string(),
      terms: z.literal(true, {
        errorMap: () => ({ message: t('auth.validation.termsRequired') }),
      }),
    })
    .refine((d) => d.password === d.confirmPassword, {
      message: t('auth.validation.passwordMatch'),
      path: ['confirmPassword'],
    });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', mobile: '', password: '', confirmPassword: '', terms: false },
  });

  const passwordVal = watch('password');
  const strength = evaluatePasswordStrength(passwordVal);

  const handleFormSubmit = (data) => {
    setServerError('');
    setPendingPayload(data);
    setStep('otp');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    try {
      await authService.verifySimulatedOtp(otpCode);
      const user = await signup(pendingPayload);
      setCreatedUser(user);
      setStep('success');
      toast.success(t('auth.signupSuccessTitle'));
    } catch (err) {
      const msgKey = err.message || 'auth.errors.invalidOtp';
      if (msgKey.includes('duplicateAccount')) {
        setServerError(t(msgKey));
        setStep('form');
      } else {
        setOtpError(t(msgKey));
      }
    }
  };

  return (
    <AuthLayout maxWidth="max-w-[500px]">
      {step === 'form' && (
        <>
          <div className="mb-7">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-6 bg-accent" aria-hidden="true" />
              <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
                Citizen registration · Step 01 of 02
              </span>
            </div>
            <h1 className="mt-4 font-display text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-ink sm:text-[36px]">
              {t('auth.signupTitle')}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{t('auth.signupSubtitle')}</p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-5 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('auth.fullNameLabel')}
                required
                autoComplete="name"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label={t('auth.mobileLabel')}
                type="tel"
                maxLength={10}
                required
                autoComplete="tel-national"
                error={errors.mobile?.message}
                {...register('mobile')}
              />
            </div>

            <Input
              label={t('auth.emailLabel')}
              type="email"
              required
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="gov-label">
                  <span>{t('auth.passwordLabel')}</span>
                  <span className="ml-1 text-accent" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`gov-input pr-10 ${
                      errors.password ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : ''
                    }`}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label="Toggle password"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[2px] p-1 text-faint transition-colors hover:text-ink"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="field-error">{errors.password.message}</p>}
              </div>

              <Input
                label={t('auth.confirmPasswordLabel')}
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            {passwordVal && (
              <div className="border border-line bg-surface px-3.5 py-2.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-mono uppercase tracking-[0.1em] text-faint">
                    {t('auth.passwordStrength')}
                  </span>
                  <span className={`font-mono text-[9px] font-semibold uppercase tracking-[0.08em] ${strength.textColor}`}>
                    {t(strength.labelKey)}
                  </span>
                </div>
                <div className="mt-2 flex h-1 gap-1">
                  {[1, 2, 3, 4, 5].map((bar) => (
                    <div
                      key={bar}
                      className={`flex-1 ${
                        bar <= strength.score ? strength.color : 'bg-raised'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-[11.5px] leading-relaxed text-muted">
                <input
                  type="checkbox"
                  className="mt-0.5 h-3.5 w-3.5 rounded-[2px] border-line text-brand focus:ring-brand/25"
                  {...register('terms')}
                />
                <span>{t('auth.termsLabel')}</span>
              </label>
              {errors.terms && <p className="field-error">{errors.terms.message}</p>}
            </div>

            <Button type="submit" className="w-full" size="lg" variant="primary">
              <UserPlus className="h-3.5 w-3.5" />
              {t('auth.signupBtn')}
            </Button>
          </form>

          <p className="mt-6 border-t border-line pt-5 text-center text-[12px] text-muted">
            {t('auth.haveAccount')}{' '}
            <Link to="/login" className="font-medium text-brand-ink underline-offset-4 hover:underline">
              {t('auth.loginLink')}
            </Link>
          </p>
        </>
      )}

      {step === 'otp' && (
        <>
          <div className="mb-7">
            <div className="flex items-center gap-2.5">
              <span className="h-px w-6 bg-accent" aria-hidden="true" />
              <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
                Citizen registration · Step 02 of 02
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

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <Input
              label={t('auth.otpLabel')}
              maxLength={6}
              inputMode="numeric"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              error={otpError}
              required
              className="font-mono text-lg tracking-[0.5em]"
            />
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setStep('form')}>
                <ArrowLeft className="h-3.5 w-3.5" />
                {t('common.back')}
              </Button>
              <Button type="submit" className="flex-1" loading={loading}>
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('auth.verifyOtpBtn')}
              </Button>
            </div>
          </form>
        </>
      )}

      {step === 'success' && createdUser && (
        <>
          <div className="border border-line bg-surface">
            <div className="border-b border-line bg-raised px-6 py-3">
              <p className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                Registration complete
              </p>
            </div>
            <div className="p-6 text-center sm:p-8">
              <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
              </span>
              <h2 className="font-display text-[28px] font-normal leading-tight text-ink">
                {t('auth.signupSuccessTitle')}
              </h2>
              <p className="mt-2 text-[12px] text-muted">{t('auth.yourUserId')}</p>
              <p className="mx-auto my-5 max-w-xs border border-dashed border-brand/40 bg-brand/[0.04] px-5 py-3.5 font-mono text-[19px] font-medium tracking-[0.12em] text-brand-ink">
                {createdUser.userId}
              </p>
              <p className="mx-auto max-w-sm text-[11px] leading-relaxed text-faint">
                {t('auth.saveUserIdNote')}
              </p>

              <div className="mt-7 flex flex-col gap-2.5 border-t border-line pt-5 sm:flex-row">
                <Button className="flex-1" onClick={() => navigate('/dashboard/complete-profile')}>
                  {t('auth.goToDashboard')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => navigate('/login')}>
                  {t('auth.goToLogin')}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
