import { ChevronDown, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function LanguageSwitcher({ compact = false, className = '', tone = 'light' }) {
  const { language, changeLanguage, supportedLanguages } = useLanguage();
  const isDark = tone === 'dark';

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Globe
        className={`pointer-events-none absolute left-2 h-3 w-3 ${
          isDark ? 'text-white/50' : 'text-faint'
        }`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <select
        aria-label="Select language"
        value={language}
        onChange={(e) => changeLanguage(e.target.value)}
        className={`appearance-none rounded-[2px] border py-1.5 pl-[26px] pr-6 font-mono text-[9px] font-medium uppercase tracking-[0.08em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
          isDark
            ? 'border-transparent bg-transparent text-white/70 hover:text-white focus-visible:ring-white/30 focus-visible:ring-offset-[#0E3F30]'
            : 'border-line bg-surface text-muted hover:border-ink/30 hover:text-ink focus-visible:ring-brand/25 focus-visible:ring-offset-canvas'
        } ${compact ? 'max-w-[118px]' : ''}`}
      >
        {supportedLanguages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute right-1.5 h-3 w-3 ${
          isDark ? 'text-white/40' : 'text-faint'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
