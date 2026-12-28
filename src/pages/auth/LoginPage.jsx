import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Eye, EyeOff, LogIn } from 'lucide-react';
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
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z.string().min(1, 'Password is required.'),
    rememberMe: z.boolean().optional(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const user = await login(data);
      toast.success(t('dashboard.welcome', { name: user.name }));
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-6 bg-accent" aria-hidden="true" />
          <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
            Citizen Login
          </span>
        </div>
        <h1 className="mt-4 font-display text-[34px] font-normal leading-[1.08] text-ink">
          {t('auth.loginTitle')}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Sign in with your email to access your citizen profile and schemes.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label={t('auth.emailLabel')}
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-faint hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password.message}</p>}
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
          <span>{t('auth.loginBtn')}</span>
        </Button>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-center text-[12px] text-muted">
        {t('auth.noAccount')}{' '}
        <Link to="/signup" className="font-medium text-brand-ink underline-offset-4 hover:underline">
          {t('auth.createAccountLink')}
        </Link>
      </p>
    </AuthLayout>
  );
}
