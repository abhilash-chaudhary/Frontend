import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export function SignupPage() {
  const { t } = useTranslation();
  const { signup, loading } = useAuth();
  const navigate = useNavigate();

  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  // Only fields used by Minor-Project-Backend / Supabase Auth:
  // full_name (name), email, password
  const schema = z
    .object({
      name: z
        .string()
        .trim()
        .min(1, 'Full name is required.')
        .max(100, 'Full name cannot exceed 100 characters.'),
      email: z
        .string()
        .trim()
        .email('Please enter a valid email address.')
        .max(254, 'Email cannot exceed 254 characters.'),
      password: z.string().min(6, 'Password must be at least 6 characters.'),
      confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const result = await signup({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      if (result.requiresEmailConfirmation) {
        setNeedsConfirmation(true);
        toast.success('Account created! Please check your email to confirm.');
      } else {
        toast.success('Citizen profile created successfully.');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setServerError(err.message || 'Could not create account. Please try again.');
    }
  };

  if (needsConfirmation) {
    return (
      <AuthLayout>
        <div className="border border-line bg-surface p-7 text-center">
          <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <h1 className="font-display text-[28px] font-normal text-ink">
            Verify your email
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            We sent a confirmation link to your email address. After confirming, sign in to access
            your citizen profile and recommended schemes.
          </p>
          <div className="mt-6">
            <Link to="/login">
              <Button className="w-full" variant="primary">
                Go to Login
              </Button>
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="mb-7">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-6 bg-accent" aria-hidden="true" />
          <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
            Citizen Signup
          </span>
        </div>
        <h1 className="mt-4 font-display text-[32px] font-normal leading-[1.08] text-ink">
          {t('auth.signupTitle')}
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Create your citizen account to browse and get matched with relevant schemes.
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
          label={t('auth.fullNameLabel')}
          required
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label={t('auth.emailLabel')}
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <label htmlFor="signup-password" className="gov-label">
            <span>{t('auth.passwordLabel')}</span>
            <span className="ml-1 text-accent" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <input
              id="signup-password"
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
              aria-label="Toggle password visibility"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-faint hover:text-ink"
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

        <Button type="submit" className="w-full" size="lg" variant="primary" loading={loading}>
          <UserPlus className="h-3.5 w-3.5" />
          <span>{t('auth.signupBtn')}</span>
        </Button>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-center text-[12px] text-muted">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="font-medium text-brand-ink underline-offset-4 hover:underline">
          {t('auth.loginLink')}
        </Link>
      </p>
    </AuthLayout>
  );
}
