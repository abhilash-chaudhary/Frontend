import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowUpRight, Bookmark, MapPin } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { usePortal } from '../../context/PortalContext';

export function SchemeDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { findSchemeById, savedIds, toggleSave } = usePortal();

  const scheme = location.state?.scheme || findSchemeById(id);

  if (!scheme) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas">
        <Navbar />
        <main className="gov-container flex-1 py-16">
          <EmptyState
            title={t('common.noResults')}
            description="Open a scheme from Browse Schemes or your Recommended Schemes list."
            actionLabel={t('nav.browseSchemes')}
            onAction={() => navigate('/schemes')}
          />
        </main>
        <Footer />
      </div>
    );
  }

  const isSaved = savedIds.includes(scheme.id);
  const title = scheme.scheme_name || scheme.title || 'Scheme';
  const applyUrl = scheme.url && /^https?:\/\//i.test(scheme.url) ? scheme.url : null;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-8 sm:py-12">
            <Link
              to="/schemes"
              className="inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3 w-3" />
              {t('nav.browseSchemes')}
            </Link>

            <div className="mt-6 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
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

              <h1 className="mt-4 font-display text-[32px] font-normal leading-[1.1] text-ink sm:text-[42px]">
                {title}
              </h1>

              {scheme.title && scheme.title !== title && (
                <p className="mt-2 text-[13px] text-muted">{scheme.title}</p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {applyUrl && (
                  <a href={applyUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="accent">
                      <span>Apply</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </a>
                )}

                <Button variant="outline" onClick={() => toggleSave(scheme)}>
                  <Bookmark
                    className={`h-3.5 w-3.5 ${isSaved ? 'fill-current text-accent' : ''}`}
                    strokeWidth={1.75}
                  />
                  <span>{isSaved ? t('schemes.savedScheme') : t('schemes.saveScheme')}</span>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="gov-container py-10">
          <div className="max-w-3xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
              Scheme Summary
            </h2>
            <p className="mt-4 text-[14.5px] leading-7 text-ink">
              {scheme.snippet || 'No summary text was provided by the backend for this scheme.'}
            </p>
            {scheme.page !== null && scheme.page !== undefined && (
              <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                Reference page: {scheme.page}
              </p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
