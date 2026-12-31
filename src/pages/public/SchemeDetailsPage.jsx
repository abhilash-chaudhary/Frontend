import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowUpRight, Bookmark, MapPin } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';
import { usePortal } from '../../context/PortalContext';
import { schemeService } from '../../services/schemeService';
import { RichText } from '../../components/common/RichText';

const SECTION_LABELS = [
  { key: 'about', title: 'About the Scheme' },
  { key: 'benefit', title: 'Benefits' },
  { key: 'eligibility', title: 'Eligibility Criteria' },
  { key: 'documents', title: 'Required Documents' },
  { key: 'how_to_apply', title: 'How to Apply' },
  { key: 'related', title: 'Related Schemes' },
  { key: 'faq', title: 'FAQs' },
];

export function SchemeDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { findSchemeById, savedIds, toggleSave } = usePortal();

  const initial = location.state?.scheme || findSchemeById(id) || null;
  const [scheme, setScheme] = useState(initial);
  const [loading, setLoading] = useState(!initial?.sections && !initial?.full_text);

  useEffect(() => {
    let active = true;
    const targetId = initial?.schemeId ?? (/^\d+$/.test(id || '') ? id : null);
    if (!targetId) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    schemeService
      .getSchemeDetails(targetId)
      .then((detail) => {
        if (active && detail) {
          setScheme((prev) => ({ ...(prev || {}), ...detail }));
        }
      })
      .catch(() => {
        // Keep card preview data if backend detail endpoint is not available yet
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!scheme && !loading) {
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

  const isSaved = scheme ? savedIds.includes(scheme.id) : false;
  const title = scheme?.scheme_name || scheme?.title || 'Scheme';
  const applyUrl = scheme?.url && /^https?:\/\//i.test(scheme.url) ? scheme.url : null;
  const sections = scheme?.sections || {};
  const availableSections = SECTION_LABELS.filter(
    (s) => sections[s.key] && String(sections[s.key]).trim() !== ''
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-8 sm:py-12">
            <Link
              to="/schemes"
              className="inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3 w-3" />
              {t('nav.browseSchemes')}
            </Link>

            {scheme && (
              <div className="mt-6 max-w-4xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 border border-line bg-raised px-2 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] text-muted">
                    <MapPin className="h-2.5 w-2.5" strokeWidth={1.75} />
                    {scheme.state || scheme.govt_type || t('common.central')}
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
                  {scheme.employment && (
                    <span className="border border-line bg-canvas px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
                      For: {scheme.employment}
                    </span>
                  )}
                  {scheme.verified_on && (
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
                      Verified {scheme.verified_on}
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-display text-[32px] font-normal leading-[1.1] text-ink sm:text-[42px]">
                  {title}
                </h1>

                {scheme.benefit && (
                  <div className="mt-4 border-l-2 border-accent bg-accent-soft/50 px-4 py-3">
                    <p className="text-[14px] font-medium leading-relaxed text-ink">
                      {scheme.benefit}
                    </p>
                  </div>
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
            )}
          </div>
        </section>

        {/* Full-Width Written Scheme Details */}
        <section className="gov-container py-10">
          <div className="max-w-4xl space-y-6">
            {loading ? (
              <div className="space-y-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                  Loading full scheme details…
                </p>
                <SkeletonLoader count={3} />
              </div>
            ) : availableSections.length > 0 ? (
              availableSections.map((sec) => (
                <article key={sec.key} className="border border-line bg-surface p-6 sm:p-8">
                  <h2 className="font-mono text-[10px] font-medium uppercase tracking-micro text-accent">
                    {sec.title}
                  </h2>
                  <RichText
                    text={String(sections[sec.key])}
                    className="mt-4 text-[14.5px] leading-7 text-ink"
                  />
                </article>
              ))
            ) : scheme?.full_text ? (
              <article className="border border-line bg-surface p-6 sm:p-8">
                <h2 className="font-mono text-[10px] font-medium uppercase tracking-micro text-accent">
                  Scheme Details
                </h2>
                <RichText
                  text={scheme.full_text}
                  className="mt-4 text-[14.5px] leading-7 text-ink"
                />
              </article>
            ) : (
              <article className="border border-line bg-surface p-6 sm:p-8">
                <h2 className="font-mono text-[10px] font-medium uppercase tracking-micro text-accent">
                  Scheme Overview
                </h2>
                <RichText
                  text={
                    scheme?.summary ||
                    scheme?.snippet ||
                    'Detailed written information for this scheme is not available yet.'
                  }
                  className="mt-4 text-[14.5px] leading-7 text-ink"
                />
              </article>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
