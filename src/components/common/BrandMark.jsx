export function BrandMark({ className = '', tone = 'solid' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${
        tone === 'outline'
          ? 'border border-white/25 bg-white/5 text-white'
          : 'bg-brand text-white'
      } ${className}`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="h-[70%] w-[70%]">
        <path
          d="M15 43V32a17 17 0 0 1 34 0v11"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="square"
        />
        <path
          d="M24 43V34a8 8 0 0 1 16 0v9"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="square"
          opacity="0.55"
        />
        <path d="M11 47h42" stroke="currentColor" strokeWidth="3.6" strokeLinecap="square" />
        <circle cx="50" cy="15" r="3" fill="currentColor" opacity="0.65" />
      </svg>
    </span>
  );
}

export function BrandLockup({ name, descriptor, tone = 'dark', className = '' }) {
  const isLight = tone === 'light';

  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <BrandMark
        tone={isLight ? 'outline' : 'solid'}
        className={`h-10 w-10 shrink-0 ${isLight ? '' : 'rounded-[3px]'}`}
      />
      <span className="min-w-0 leading-none">
        <span
          className={`block font-display text-[23px] font-semibold leading-none tracking-[-0.02em] ${
            isLight ? 'text-white' : 'text-ink'
          }`}
        >
          {name}
        </span>
        {descriptor && (
          <span
            className={`mt-1.5 block truncate font-mono text-[8px] font-medium uppercase tracking-[0.18em] ${
              isLight ? 'text-white/50' : 'text-muted'
            }`}
          >
            {descriptor}
          </span>
        )}
      </span>
    </span>
  );
}
