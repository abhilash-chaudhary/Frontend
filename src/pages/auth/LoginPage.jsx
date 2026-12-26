import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export function LoginPage() {
  const { t } = useTranslation();
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    identifier: z.string().min(1, t('auth.validation.identifierRequired')),
    password: z.string().min(1, t('auth.validation.passwordRequired')),
    rememberMe: z.boolean().optional(),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { identifier: '', password: '', rememberMe: false },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const user = await login(data);
      toast.success(t('dashboard.welcome', { name: user.name }));
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(location.state?.from || '/dashboard', { replace: true });
      }
    } catch (err) {
      setServerError(t(err.message || 'auth.errors.invalidCredentials'));
    }
  };

  const fillDemo = (identifier, password) => {
    setValue('identifier', identifier);
    setValue('password', password);
    setServerError('');
  };

  const demoAccounts = [
    {
      label: t('auth.demoCitizenBtn'),
      identifier: 'JS-2026-1042',
      password: 'Citizen@123',
      tone: 'brand',
    },
    {
      label: t('auth.demoPartialBtn'),
      identifier: 'priya.deshmukh@example.in',
      password: 'Priya@123',
      tone: 'brand',
    },
    {
      label: t('auth.demoAdminBtn'),
      identifier: 'admin@jansetu.demo',
      password: 'Admin@123',
      tone: 'accent',
    },
  ];

  return (
    <AuthLayout>
      <div className="mb-8">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-6 bg-accent" aria-hidden="true" />
          <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
            Citizen access · Secure session
          </span>
        </div>
        <h1 className="mt-4 font-display text-[34px] font-normal leading-[1.08] tracking-[-0.02em] text-ink">
          {t('auth.loginTitle')}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">{t('auth.loginSubtitle')}</p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label={t('auth.identifierLabel')}
          placeholder={t('auth.identifierPlaceholder')}
          required
          autoComplete="username"
          error={errors.identifier?.message}
          {...register('identifier')}
        />

        <div>
          <label htmlFor="login-password" className="gov-label">
            <span>{t('auth.passwordLabel')}</span>
            <span className="ml-1 text-accent" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`gov-input pr-10 ${
                errors.password ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : ''
              }`}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label="Toggle password visibility"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[2px] p-1 text-faint transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="field-error">{errors.password.message}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 py-1 text-[11px]">
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded-[2px] border-line text-brand focus:ring-brand/25"
              {...register('rememberMe')}
            />
            <span>{t('auth.rememberMe')}</span>
          </label>
          <Link
            to="/forgot-password"
            className="font-medium text-brand-ink underline-offset-4 hover:underline"
          >
            {t('auth.forgotPassword')}
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          <LogIn className="h-3.5 w-3.5" />
          {t('auth.loginBtn')}
        </Button>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-center text-[12px] text-muted">
        {t('auth.noAccount')}{' '}
        <Link to="/signup" className="font-medium text-brand-ink underline-offset-4 hover:underline">
          {t('auth.createAccountLink')}
        </Link>
      </p>

      <div className="mt-6 border border-line bg-surface">
        <div className="flex items-center gap-2 border-b border-line bg-raised px-4 py-2.5">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
          <p className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
            {t('auth.demoAccountsTitle')}
          </p>
        </div>
        <div className="divide-y divide-line">
          {demoAccounts.map((account) => (
            <button
              key={account.identifier}
              type="button"
              onClick={() => fillDemo(account.identifier, account.password)}
              className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-raised/70"
            >
              <span className="min-w-0">
                <span className="block text-[11px] font-medium text-ink">{account.label}</span>
                <span className="mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[0.06em] text-faint">
                  {account.identifier}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-faint transition-colors group-hover:text-accent" />
            </button>
          ))}
        </div>
        <p className="border-t border-line px-4 py-2 font-mono text-[7.5px] uppercase tracking-[0.1em] text-faint">
          Click an account to prefill credentials · Demo environment
        </p>
      </div>
    </AuthLayout>
  );
}
