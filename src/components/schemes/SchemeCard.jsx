import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Bookmark, CheckCircle2, HelpCircle, MapPin } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

function cleanSnippet(text) {
  if (!text) return '';
  return String(text)
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function SchemeCard({ scheme, viewMode = 'grid' }) {
  const { t } = useTranslation();
  const { savedIds, toggleSave } = usePortal();

  const isSaved = savedIds.includes(scheme.id);
  const isList = viewMode === 'list';
  const title = scheme.scheme_name || scheme.title || 'Scheme';
  const detailId = scheme.schemeId ?? scheme.id;
  const applyUrl = scheme.url && /^https?:\/\//i.test(scheme.url) ? scheme.url : null;
  const benefitText = cleanSnippet(scheme.benefit);
  const summaryText = cleanSnippet(scheme.summary || scheme.snippet || '');
  const whyText = cleanSnippet(scheme.why);

  return (
    <article
      className={`group flex h-full min-w-0 flex-col border border-line bg-surface transition-colors duration-200 hover:border-ink/35 ${
        isList ? 'md:flex-row' : ''
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        {/* Top badges */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 border border-line bg-raised px-2 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] text-muted">
              <MapPin className="h-2.5 w-2.5 shrink-0" strokeWidth={1.75} />
              <span className="break-words">{scheme.state || scheme.govt_type || t('common.central')}</span>
            </span>
            {scheme.govt_type && (
              <span className="border border-line bg-canvas px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                {scheme.govt_type}
              </span>
            )}
            {scheme.category && (
              <span className="border border-line bg-canvas px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
                {scheme.category}
              </span>
            )}
          </div>

          {scheme.eligibility === 'likely' && (
            <span className="inline-flex shrink-0 items-center gap-1 border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-2.5 w-2.5" />
              Likely eligible
            </span>
          )}
          {scheme.eligibility === 'check' && (
            <span className="inline-flex shrink-0 items-center gap-1 border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
              <HelpCircle className="h-2.5 w-2.5" />
              Check eligibility
            </span>
          )}
        </div>

        {/* Title — wraps cleanly without cutting off */}
        <Link to={`/schemes/${detailId}`} state={{ scheme }} className="mt-3.5 block">
          <h3 className="break-words font-display text-[20px] font-normal leading-[1.28] text-ink transition-colors group-hover:text-brand-ink">
            {title}
          </h3>
        </Link>

        {/* Optional metadata */}
        {(scheme.employment || scheme.verified_on) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
            {scheme.employment && <span>For: {scheme.employment}</span>}
            {scheme.verified_on && <span>Verified {scheme.verified_on}</span>}
          </div>
        )}

        {/* Benefit highlight — no truncation so full benefit reads cleanly */}
        {benefitText && (
          <div className="mt-3 border-l-2 border-accent bg-accent-soft/50 py-2 pl-3 pr-2.5">
            <p className="break-words text-[12.5px] font-medium leading-relaxed text-ink">
              {benefitText}
            </p>
          </div>
        )}

        {/* Summary — full RAG-shortened summary without mid-line clipping */}
        {summaryText && summaryText !== benefitText && (
          <p className="mt-3 break-words text-[13px] leading-relaxed text-muted">
            {summaryText}
          </p>
        )}

        {/* Why recommended */}
        {whyText && (
          <p className="mt-3 break-words border-t border-line pt-2.5 text-[11.5px] leading-relaxed text-brand-ink">
            <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-faint">
              Why:{' '}
            </span>
            {whyText}
          </p>
        )}
      </div>

      {/* Footer actions */}
      <div
        className={`mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 sm:px-6 ${
          isList
            ? 'md:w-56 md:flex-col md:items-stretch md:justify-center md:border-l md:border-t-0 md:px-5'
            : ''
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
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
            to={`/schemes/${detailId}`}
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
