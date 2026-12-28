import { useEffect, useRef, useState } from 'react';
import { Check, Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function LanguageSwitcher({ className = '', tone = 'light' }) {
  const { language, changeLanguage, supportedLanguages } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const isDark = tone === 'dark';

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const current = supportedLanguages.find((l) => l.code === language) || supportedLanguages[0];

  return (
    <div ref={wrapperRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Change language (${current?.nativeName || language})`}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={`Language: ${current?.nativeName || language}`}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] transition-colors ${
          isDark
            ? 'text-white/75 hover:bg-white/10 hover:text-white'
            : 'border border-line bg-surface text-muted hover:border-ink/30 hover:text-ink'
        }`}
      >
        <Languages className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute right-0 top-10 z-50 w-40 border border-line bg-surface py-1 shadow-soft"
        >
          {supportedLanguages.map((lang) => {
            const selected = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  changeLanguage(lang.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-[12px] transition-colors ${
                  selected
                    ? 'bg-raised font-medium text-brand-ink'
                    : 'text-ink hover:bg-raised/70'
                }`}
              >
                <span>{lang.nativeName}</span>
                {selected && <Check className="h-3.5 w-3.5 text-brand-ink" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
