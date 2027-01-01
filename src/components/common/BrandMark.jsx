import sahayakLogo from '../../assets/images/sahayak-logo.png';

export function BrandMark({ className = '' }) {
  return (
    <span className={`inline-flex items-center justify-center ${className}`}>
      <img
        src={sahayakLogo}
        alt="सहायक"
        className="h-full w-auto object-contain"
      />
    </span>
  );
}

export function BrandLockup({ name = 'सहायक', descriptor, tone = 'dark', className = '' }) {
  const isLight = tone === 'light';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        className={`inline-flex items-center justify-center ${
          isLight
            ? 'rounded-[4px] bg-white px-2.5 py-1 shadow-sm'
            : 'dark:rounded-[4px] dark:bg-white dark:px-2 dark:py-0.5'
        }`}
      >
        <img
          src={sahayakLogo}
          alt={name || 'सहायक'}
          className="h-7 w-auto object-contain sm:h-8"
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
