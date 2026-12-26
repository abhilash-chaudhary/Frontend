import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';

export function ThemeSwitcher({ className = '', tone = 'light' }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const isDarkTone = tone === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
      aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-[2px] transition-colors ${
        isDarkTone
          ? 'text-white/60 hover:bg-white/10 hover:text-white'
          : 'border border-line bg-surface text-muted hover:border-ink/30 hover:text-ink'
      } ${className}`}
    >
      {theme === 'dark' ? (
        <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
      ) : (
        <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
    </button>
  );
}
