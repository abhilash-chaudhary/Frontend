import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GitCompare,
  Globe,
  Printer,
  Share2,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GovernmentBadge } from '../../components/schemes/SchemeBadge';
import { EligibilityCard } from '../../components/schemes/EligibilityCard';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { usePortal } from '../../context/PortalContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { evaluateSchemeEligibility } from '../../services/eligibilityService';
import { getLocalizedSchemeContent } from '../../services/schemeService';
import { formatDateLocale } from '../../utils/formatters';

function ArticleSection({ index, title, children }) {
  return (
    <section className="border-t border-line py-7 first:border-t-0 first:pt-0">
      <div className="mb-4 flex items-baseline gap-3">
        <span className="font-mono text-[9px] font-medium tracking-label text-accent">{index}</span>
        <h2 className="font-display text-[24px] font-normal leading-tight text-ink">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function SchemeDetailsPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const {
    schemes,
    savedIds,
    toggleSave,
    compareIds,
    toggleCompare,
    recordView,
    addApplication,
  } = usePortal();
  const navigate = useNavigate();

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [refNum, setRefNum] = useState('');
  const [applyNotes, setApplyNotes] = useState('');

  const scheme = useMemo(() => schemes.find((s) => s.id === id), [schemes, id]);

  useEffect(() => {
    if (scheme?.id) {
      recordView(scheme.id);
    }
  }, [scheme?.id]);

  if (!scheme) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas">
        <Navbar />
        <main className="gov-container flex-1 py-16">
          <EmptyState
            title={t('common.noResults')}
            actionLabel={t('nav.browseSchemes')}
            onAction={() => navigate('/schemes')}
          />
        </main>
        <Footer />
      </div>
    );
  }

  const localized = getLocalizedSchemeContent(scheme, language);
  const evaluation = isAuthenticated ? evaluateSchemeEligibility(scheme, user?.profile) : null;
  const isSaved = savedIds.includes(scheme.id);
  const isCompared = compareIds.includes(scheme.id);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t('schemes.linkCopied'));
    } catch {
      toast.info(window.location.href);
    }
  };

  const handleTrackApplied = async (e) => {
    e.preventDefault();
    await addApplication({
      schemeId: scheme.id,
      schemeTitle: scheme.title,
      status: 'Applied',
      referenceNumber: refNum,
      notes: applyNotes,
    });
    setApplyModalOpen(false);
    setRefNum('');
    setApplyNotes('');
    toast.success(t('applications.statuses.Applied'));
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* Masthead */}
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-8 sm:py-12">
            <Link
              to="/schemes"
              className="no-print inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3 w-3" />
              {t('nav.browseSchemes')}
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <GovernmentBadge governmentType={scheme.governmentType} state={scheme.state} />
                  <span className="h-3 w-px bg-line" aria-hidden="true" />
                  <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
                    {t(`categories.${scheme.category}`)}
                  </span>
                  <span className="border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.08em] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {scheme.status}
                  </span>
                </div>

                <h1 className="mt-4 max-w-3xl font-display text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-ink sm:text-[44px]">
                  {localized.title}
                </h1>

                <p className="mt-3 flex items-center gap-2 text-[12px] font-medium text-muted">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.75} />
                  <span>{localized.department}</span>
                </p>

                {!localized.isTranslated && language !== 'en' && (
                  <div className="mt-5 flex items-start gap-2.5 border border-amber-200/80 bg-amber-50/70 p-3 text-[11.5px] leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{t('common.verifiedOriginalNotice')}</span>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-2 no-print">
                  <a href={scheme.officialUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="accent">
                      <span>{t('common.applyOfficial')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </a>

                  <Button variant="outline" onClick={() => toggleSave(scheme.id)}>
                    <Bookmark
                      className={`h-3.5 w-3.5 ${isSaved ? 'fill-current text-accent' : ''}`}
                      strokeWidth={1.75}
                    />
                    <span>{isSaved ? t('schemes.savedScheme') : t('schemes.saveScheme')}</span>
                  </Button>

                  <Button variant="outline" onClick={() => toggleCompare(scheme.id)}>
                    <GitCompare
                      className={`h-3.5 w-3.5 ${isCompared ? 'text-brand-ink' : ''}`}
                      strokeWidth={1.75}
                    />
                    <span>{t('schemes.compareScheme')}</span>
                  </Button>

                  {isAuthenticated && (
                    <Button variant="outline" onClick={() => setApplyModalOpen(true)}>
                      <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>{t('schemes.markApplied')}</span>
                    </Button>
                  )}

                  <Button variant="ghost" onClick={handleShare}>
                    <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t('schemes.shareScheme')}</span>
                  </Button>

                  <Button variant="ghost" onClick={() => window.print()}>
                    <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t('schemes.printScheme')}</span>
                  </Button>
                </div>
              </div>

              {/* At-a-glance card */}
              <div className="lg:col-span-4">
                <div className="border border-line bg-canvas">
                  <div className="border-b border-line px-5 py-3">
                    <p className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                      At a glance
                    </p>
                  </div>
                  <dl className="divide-y divide-line">
                    <div className="flex items-center justify-between gap-4 px-5 py-3">
                      <dt className="text-[11px] text-muted">{t('schemes.govType')}</dt>
                      <dd className="text-right text-[11px] font-medium text-ink">
                        {scheme.governmentType === 'Central'
                          ? t('common.central')
                          : `${t('common.state')} · ${scheme.state}`}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-5 py-3">
                      <dt className="text-[11px] text-muted">{t('schemes.category')}</dt>
                      <dd className="text-right text-[11px] font-medium text-ink">
                        {t(`categories.${scheme.category}`)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-5 py-3">
                      <dt className="text-[11px] text-muted">Scheme ID</dt>
                      <dd className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {scheme.id}
                      </dd>
                    </div>
                  </dl>
                  <div className="border-t border-line bg-raised px-5 py-3">
                    <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-faint">
                      Always verify details on the official portal before applying.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="gov-container py-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              {isAuthenticated && (
                <div className="mb-8">
                  <EligibilityCard evaluation={evaluation} />
                </div>
              )}

              <article>
                <ArticleSection index="01" title={t('schemes.overview')}>
                  <p className="max-w-2xl text-[13.5px] leading-7 text-muted">{scheme.overview}</p>

                  {scheme.objectives?.length > 0 && (
                    <div className="mt-6 border border-line bg-surface p-5">
                      <h3 className="mb-2 font-mono text-[9px] font-medium uppercase tracking-label text-muted">
                        {t('schemes.objectives')}
                      </h3>
                      <ul className="divide-y divide-line">
                        {scheme.objectives.map((obj, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 py-2.5 text-[13px] leading-relaxed text-ink first:pt-0 last:pb-0"
                          >
                            <span className="pt-0.5 font-mono text-[9px] text-faint">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </ArticleSection>

                <ArticleSection index="02" title={t('schemes.benefits')}>
                  <ul className="divide-y divide-line border-y border-line">
                    {scheme.benefits?.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-3 py-3.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          strokeWidth={1.75}
                        />
                        <span className="text-[13px] leading-relaxed text-ink">{b}</span>
                      </li>
                    ))}
                  </ul>
                </ArticleSection>

                <ArticleSection index="03" title={t('schemes.eligibilityCriteria')}>
                  <p className="border-l-2 border-brand bg-surface p-4 text-[13px] leading-relaxed text-ink">
                    {scheme.eligibilityRules?.summaryText}
                  </p>
                </ArticleSection>

                <ArticleSection index="04" title={t('schemes.requiredDocuments')}>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {scheme.requiredDocuments?.map((doc, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2.5 border border-line bg-surface px-3.5 py-2.5 text-[11.5px] font-medium text-ink"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-faint" strokeWidth={1.75} />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </ArticleSection>

                <ArticleSection index="05" title={t('schemes.applicationProcess')}>
                  <ol className="border-t border-line">
                    {scheme.applicationProcess?.map((stepText, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-4 border-b border-line py-3.5"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-line bg-surface font-mono text-[9px] font-medium text-muted">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="pt-0.5 text-[13px] leading-relaxed text-ink">
                          {stepText}
                        </span>
                      </li>
                    ))}
                  </ol>
                </ArticleSection>

                {scheme.faqs?.length > 0 && (
                  <ArticleSection index="06" title={t('schemes.faqs')}>
                    <div className="divide-y divide-line border-y border-line">
                      {scheme.faqs.map((faq, idx) => (
                        <div key={idx} className="py-4">
                          <h3 className="font-display text-[17px] font-normal leading-snug text-ink">
                            {faq.q}
                          </h3>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                            {faq.a}
                          </p>
                        </div>
                      ))}
                    </div>
                  </ArticleSection>
                )}
              </article>
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-[140px] space-y-5 no-print">
                <div className="border border-line bg-surface">
                  <div className="border-b border-line px-5 py-3.5">
                    <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                      {t('schemes.importantDates')}
                    </h2>
                  </div>
                  <dl className="divide-y divide-line">
                    <div className="flex items-start justify-between gap-4 px-5 py-3.5">
                      <dt className="flex items-center gap-2 text-[11px] text-muted">
                        <Calendar className="h-3.5 w-3.5 text-faint" strokeWidth={1.75} />
                        <span>{t('schemes.startDate')}</span>
                      </dt>
                      <dd className="text-right text-[11.5px] font-medium text-ink">
                        {formatDateLocale(scheme.applicationStartDate, language)}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4 px-5 py-3.5">
                      <dt className="flex items-center gap-2 text-[11px] text-muted">
                        <Calendar className="h-3.5 w-3.5 text-faint" strokeWidth={1.75} />
                        <span>{t('schemes.deadline')}</span>
                      </dt>
                      <dd className="text-right text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
                        {scheme.applicationDeadline === 'Ongoing'
                          ? 'Ongoing'
                          : formatDateLocale(scheme.applicationDeadline, language)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="border border-line bg-surface">
                  <div className="border-b border-line px-5 py-3.5">
                    <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                      Official sources
                    </h2>
                  </div>
                  <div className="divide-y divide-line">
                    <a
                      href={scheme.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-raised"
                    >
                      <span className="text-[11.5px] font-medium text-ink">
                        {t('schemes.officialWebsite')}
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-faint transition-colors group-hover:text-ink"
                        strokeWidth={1.75}
                      />
                    </a>
                    {scheme.guidelinesUrl && (
                      <a
                        href={scheme.guidelinesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-raised"
                      >
                        <span className="text-[11.5px] font-medium text-ink">
                          {t('schemes.officialGuidelines')}
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-faint transition-colors group-hover:text-ink"
                          strokeWidth={1.75}
                        />
                      </a>
                    )}
                  </div>
                  <div className="border-t border-line bg-raised px-5 py-3">
                    <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-faint">
                      External links open the ministry / department portal.
                    </p>
                  </div>
                </div>

                <a href={scheme.officialUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="primary" className="w-full">
                    {t('common.applyOfficial')}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />

      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={t('schemes.markApplied')}
      >
        <form onSubmit={handleTrackApplied} className="space-y-4">
          <p className="text-[11.5px] leading-relaxed text-muted">{t('applications.disclaimer')}</p>
          <Input
            label={t('applications.refLabel')}
            optionalLabel={t('common.optional')}
            value={refNum}
            onChange={(e) => setRefNum(e.target.value)}
          />
          <div>
            <label className="gov-label">{t('applications.notesLabel')}</label>
            <textarea
              rows={3}
              className="gov-input"
              value={applyNotes}
              onChange={(e) => setApplyNotes(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="outline" onClick={() => setApplyModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary">
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
