import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowUpRight, Bookmark, Loader2, MapPin, Send } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';
import { schemeService } from '../../services/schemeService';
import { assistantService } from '../../services/assistantService';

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
  const { language } = useLanguage();
  const { findSchemeById, savedIds, toggleSave } = usePortal();

  const initial = location.state?.scheme || findSchemeById(id) || null;
  const [scheme, setScheme] = useState(initial);
  const [loading, setLoading] = useState(!initial?.sections && !initial?.full_text);

  // Detail-page scheme-scoped chat (passes scheme_name + state to /api/chat)
  const [question, setQuestion] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);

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
        // Keep card preview data if detail endpoint isn't deployed yet
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAsk = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || chatLoading || !scheme) return;

    setChatMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setQuestion('');
    setChatLoading(true);

    try {
      const reply = await assistantService.sendMessage({
        query: q,
        lang: language,
        state: scheme.state || undefined,
        schemeName: scheme.scheme_name || scheme.title,
        conversationId,
      });
      if (reply.conversationId) setConversationId(reply.conversationId);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            reply.text ||
            (reply.grounded === false
              ? 'No verified information was found for this question.'
              : 'No response returned.'),
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text: err?.response?.data?.message || err?.message || 'Could not reach assistant.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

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
              <div className="mt-6 max-w-3xl">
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
                  <div className="mt-4 border-l-2 border-accent bg-accent-soft/50 px-4 py-2.5">
                    <p className="text-[13.5px] font-medium text-ink">{scheme.benefit}</p>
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

        <section className="gov-container py-10">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Main Sections or Full Text */}
            <div className="space-y-6 lg:col-span-8">
              {loading ? (
                <div className="space-y-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                    Loading full scheme details…
                  </p>
                  <SkeletonLoader count={2} />
                </div>
              ) : availableSections.length > 0 ? (
                availableSections.map((sec) => (
                  <div key={sec.key} className="border border-line bg-surface p-6">
                    <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-accent">
                      {sec.title}
                    </h2>
                    <div className="mt-3 whitespace-pre-line text-[14px] leading-7 text-ink">
                      {String(sections[sec.key])}
                    </div>
                  </div>
                ))
              ) : scheme?.full_text ? (
                <div className="border border-line bg-surface p-6">
                  <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
                    Scheme Details
                  </h2>
                  <div className="mt-3 whitespace-pre-line text-[14px] leading-7 text-ink">
                    {scheme.full_text}
                  </div>
                </div>
              ) : (
                <div className="border border-line bg-surface p-6">
                  <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
                    Scheme Summary
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-7 text-ink">
                    {scheme?.summary ||
                      scheme?.snippet ||
                      'No additional details were returned for this scheme.'}
                  </p>
                </div>
              )}
            </div>

            {/* Scheme-scoped RAG Chat Box (passes scheme_name & state) */}
            <aside className="lg:col-span-4">
              <div className="sticky top-[92px] border border-line bg-surface">
                <div className="border-b border-line bg-raised px-5 py-3.5">
                  <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    Ask about this scheme
                  </h2>
                </div>

                <div className="max-h-72 space-y-3 overflow-y-auto p-4">
                  {chatMessages.length === 0 ? (
                    <p className="text-[12px] leading-relaxed text-muted">
                      Ask eligibility, documents, or benefit questions specifically for{' '}
                      <strong className="text-ink">{title}</strong>.
                    </p>
                  ) : (
                    chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-[2px] border px-3 py-2 text-[12.5px] leading-relaxed ${
                          msg.role === 'user'
                            ? 'ml-6 border-brand bg-brand text-white'
                            : msg.isError
                              ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200'
                              : 'mr-4 border-line bg-canvas text-ink'
                        }`}
                      >
                        {msg.text}
                      </div>
                    ))
                  )}
                  {chatLoading && (
                    <div className="flex items-center gap-2 text-[11px] text-muted">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Thinking...</span>
                    </div>
                  )}
                </div>

                <form onSubmit={handleAsk} className="flex gap-2 border-t border-line p-3">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a question..."
                    disabled={chatLoading}
                    className="gov-input flex-1 py-2 text-[12.5px]"
                  />
                  <Button type="submit" size="sm" disabled={!question.trim() || chatLoading}>
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
