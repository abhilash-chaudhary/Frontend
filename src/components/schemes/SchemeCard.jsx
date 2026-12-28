import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Bookmark, MapPin } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function SchemeCard({ scheme, viewMode = 'grid' }) {
  const { t } = useTranslation();
  const { savedIds, toggleSave } = usePortal();

  const isSaved = savedIds.includes(scheme.id);
  const isList = viewMode === 'list';
  const title = scheme.scheme_name || scheme.title || 'Scheme';
  const applyUrl = scheme.url && /^https?:\/\//i.test(scheme.url) ? scheme.url : null;

  return (
    <article
      className={`group flex h-full min-w-0 flex-col border border-line bg-surface transition-colors duration-200 hover:border-ink/35 ${
        isList ? 'md:flex-row' : ''
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 border border-line bg-raised px-2 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] text-muted">
            <MapPin className="h-2.5 w-2.5" strokeWidth={1.75} />
            {scheme.state || t('common.central')}
          </span>
          {scheme.verified_on && (
            <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
              Verified {scheme.verified_on}
            </span>
          )}
        </div>

        <Link
          to={`/schemes/${scheme.id}`}
          state={{ scheme }}
          className="mt-3.5 block"
        >
          <h3 className="font-display text-[20px] font-normal leading-[1.24] text-ink transition-colors group-hover:text-brand-ink">
            {title}
          </h3>
        </Link>

        {scheme.snippet && (
          <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-muted">
            {scheme.snippet}
          </p>
        )}
      </div>

      <div
        className={`mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 sm:px-6 ${
          isList
            ? 'md:w-56 md:flex-col md:items-stretch md:justify-center md:border-l md:border-t-0 md:px-5'
            : ''
        }`}
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => toggleSave(scheme)}
            aria-label={t('schemes.saveScheme')}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
              isSaved ? 'text-accent' : 'text-muted hover:text-ink'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
              strokeWidth={1.75}
            />
            <span>{isSaved ? t('schemes.savedScheme') : t('schemes.saveScheme')}</span>
          </button>

          <Link
            to={`/schemes/${scheme.id}`}
            state={{ scheme }}
            className="font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
          >
            {t('common.viewDetails')}
          </Link>
        </div>

        {applyUrl && (
          <a
            href={applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-brand px-3.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-brand-dark ${
              isList ? 'w-full' : ''
            }`}
          >
            <span>Apply</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        )}
      </div>
    </article>
  );
}
