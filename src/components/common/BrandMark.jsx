import sahayakLogo from '../../assets/images/sahayak-logo.jpg';

export function BrandMark({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-[4px] bg-white px-1.5 py-0.5 ${className}`}
    >
      <img
        src={sahayakLogo}
        alt="सहायक"
        className="h-full w-auto max-w-none object-contain"
      />
    </span>
  );
}

export function BrandLockup({ name = 'सहायक', descriptor, tone = 'dark', className = '' }) {
  const isLight = tone === 'light';

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`inline-flex items-center justify-center overflow-hidden rounded-[4px] bg-white px-2 py-1 ${
          isLight ? 'shadow-sm' : 'border border-line/60 dark:border-white/20'
        }`}
      >
        <img
          src={sahayakLogo}
          alt={name || 'सहायक'}
          className="h-9 w-auto object-contain sm:h-10"
        />
      </span>
      {descriptor && (
        <span
          className={`block truncate font-mono text-[8px] font-medium uppercase tracking-[0.18em] ${
            isLight ? 'text-white/60' : 'text-muted'
          }`}
        >
          {descriptor}
        </span>
      )}
    </span>
  );
}
