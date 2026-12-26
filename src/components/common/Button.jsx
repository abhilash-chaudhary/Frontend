import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'border border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark focus-visible:ring-brand/25',
  secondary:
    'border border-ink bg-ink text-canvas hover:bg-ink/90 focus-visible:ring-ink/20',
  accent:
    'border border-accent bg-accent text-white hover:border-accent-dark hover:bg-accent-dark focus-visible:ring-accent/25',
  outline:
    'border border-line bg-transparent text-ink hover:border-ink/40 hover:bg-raised focus-visible:ring-ink/15',
  ghost:
    'border border-transparent bg-transparent text-muted hover:bg-raised hover:text-ink focus-visible:ring-ink/10',
  danger:
    'border border-rose-800 bg-rose-800 text-white hover:bg-rose-900 focus-visible:ring-rose-500/25',
  success:
    'border border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-500/25',
};

const SIZES = {
  sm: 'h-8 px-3 text-[9.5px] gap-1.5',
  md: 'h-10 px-4 text-[10px] gap-2',
  lg: 'h-12 px-6 text-[10.5px] gap-2.5',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-[2px] font-mono font-medium uppercase tracking-[0.1em] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}
