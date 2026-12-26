import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function SearchBar({ value, onChange, onSubmit, placeholder, className = '' }) {
  const { t } = useTranslation();
  const hasSubmit = Boolean(onSubmit);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form onSubmit={handleFormSubmit} className={`relative flex w-full min-w-0 items-center ${className}`}>
      <Search
        className="pointer-events-none absolute left-4 h-4 w-4 text-faint"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || t('home.searchPlaceholder')}
        className={`h-12 w-full min-w-0 rounded-[3px] border border-line bg-surface pl-11 text-sm text-ink placeholder:text-faint transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 ${
          hasSubmit ? 'pr-[104px]' : 'pr-11'
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className={`absolute rounded-[2px] p-1 text-faint transition-colors hover:text-ink ${
            hasSubmit ? 'right-[96px]' : 'right-3'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {hasSubmit && (
        <button
          type="submit"
          className="absolute bottom-[4px] right-[4px] top-[4px] rounded-[2px] bg-brand px-4 font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-brand-dark"
        >
          {t('common.search')}
        </button>
      )}
    </form>
  );
}
