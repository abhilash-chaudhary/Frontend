import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { assistantService } from '../../services/assistantService';
import { RichText } from './RichText';

function buildWelcomeMessage(text) {
  return {
    id: 'welcome',
    role: 'assistant',
    text,
    recommendations: [],
    sources: [],
  };
}

export function FloatingRagChat() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { pathname } = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState(() => [
    buildWelcomeMessage(t('assistant.greeting')),
  ]);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Keep welcome message localized when language changes and user hasn't started chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(t('assistant.greeting'))];
      }
      return prev;
    });
  }, [language, t]);

  // Scroll to bottom when messages update or panel opens
  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Hide floating widget on the dedicated full-page assistant route
  if (pathname === '/dashboard/assistant') {
    return null;
  }

  const suggested = [t('assistant.q1'), t('assistant.q2'), t('assistant.q3')].filter(
    Boolean
  );

  const handleReset = () => {
    setMessages([buildWelcomeMessage(t('assistant.greeting'))]);
    setConversationId(null);
    setInput('');
  };

  const handleSend = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const reply = await assistantService.sendMessage({
        query,
        lang: language,
        state: user?.state || undefined,
        conversationId,
      });

      if (reply.conversationId) {
        setConversationId(reply.conversationId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            reply.text ||
            (reply.grounded === false
              ? 'No verified information was found for this question.'
              : 'I received your question, but the assistant returned an empty response.'),
          ungrounded: reply.grounded === false,
          recommendations: reply.recommendations || [],
          sources: reply.sources || [],
        },
      ]);
    } catch (err) {
      const status = err?.response?.status;
      const backendError = err?.response?.data?.error;
      const backendMessage = err?.response?.data?.message;
      let errMsg =
        backendMessage ||
        err?.response?.data?.detail ||
        err?.message ||
        'Unable to connect to the assistant right now. Please try again.';

      if (status === 401 && backendError !== 'UNAUTHORIZED_RESOURCE_ACCESS') {
        errMsg =
          'Please sign in to use the AI assistant (401 Unauthorized).';
      } else if (status === 403) {
        errMsg =
          'Access blocked by backend (403 Forbidden). Please check backend CORS and security settings.';
      } else if (status === 502 || status === 503) {
        errMsg = backendMessage
          ? `${backendMessage}${backendError ? ` (${status} ${backendError})` : ` (${status})`}`
          : `RAG service error (${status}). Please try again in a moment.`;
      } else if (err?.code === 'ERR_NETWORK') {
        errMsg =
          'Network / CORS error: backend did not allow this frontend origin. Please check backend CORS configuration.';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
          isError: true,
          recommendations: [],
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Compact Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="JanSetu RAG Assistant"
          className="mb-3 flex h-[min(520px,calc(100vh-5.5rem))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-[6px] border border-line bg-surface shadow-soft"
          style={{ animation: 'rise-in 0.2s ease-out' }}
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-line bg-brand px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                <Bot className="h-4 w-4" />
                <span
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-brand bg-emerald-400"
                  aria-hidden="true"
                />
              </div>
              <div className="leading-tight">
                <h2 className="font-sans text-[13px] font-semibold tracking-tight text-white">
                  {t('assistant.title', 'JanSetu Assistant')}
                </h2>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/75">
                  Backend &amp; RAG
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset chat"
                aria-label="Reset chat"
                className="flex h-7 w-7 items-center justify-center rounded-[3px] text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="flex h-7 w-7 items-center justify-center rounded-[3px] text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-canvas/50 p-3.5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      isUser
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-surface text-brand-ink'
                    }`}
                  >
                    {isUser ? (
                      <User className="h-3 w-3" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>

                  <div className={`max-w-[82%] ${isUser ? 'text-right' : 'text-left'}`}>
                    <div
                      className={`inline-block rounded-[4px] border px-3 py-2 text-left text-[12.5px] leading-relaxed ${
                        isUser
                          ? 'border-brand bg-brand text-white'
                          : msg.isError
                            ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200'
                            : 'border-line bg-surface text-ink'
                      }`}
                    >
                      {isUser || msg.isError ? msg.text : <RichText text={msg.text} />}
                    </div>

                    {/* Scheme recommendations */}
                    {msg.recommendations?.length > 0 && (
                      <div className="mt-2 space-y-2 text-left">
                        {msg.recommendations.map((rec) => (
                          <div
                            key={rec.id || rec.title}
                            className="rounded-[4px] border border-line bg-surface p-2.5 shadow-card"
                          >
                            {rec.id ? (
                              <Link
                                to={`/schemes/${rec.id}`}
                                onClick={() => setIsOpen(false)}
                                className="block font-display text-[13.5px] font-medium leading-snug text-ink transition-colors hover:text-brand-ink"
                              >
                                {rec.title}
                              </Link>
                            ) : (
                              <p className="font-display text-[13.5px] font-medium leading-snug text-ink">
                                {rec.title}
                              </p>
                            )}
                            {rec.department && (
                              <p className="mt-0.5 text-[10px] text-muted">
                                {rec.department}
                              </p>
                            )}
                            {rec.benefitsSummary && (
                              <p className="mt-1 text-[11px] font-medium text-accent">
                                {rec.benefitsSummary}
                              </p>
                            )}
                            {msg.includeDocuments && rec.requiredDocuments?.length > 0 && (
                              <ul className="mt-1.5 space-y-0.5 border-t border-line pt-1.5">
                                {rec.requiredDocuments.map((doc, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-1.5 text-[10.5px] text-muted"
                                  >
                                    <span
                                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                                      aria-hidden="true"
                                    />
                                    <span>{doc}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            {(rec.id || rec.url) && (
                              <div className="mt-2 flex items-center gap-3 border-t border-line pt-1.5">
                                {rec.id && (
                                  <Link
                                    to={`/schemes/${rec.id}`}
                                    state={{ scheme: rec.scheme }}
                                    onClick={() => setIsOpen(false)}
                                    className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-brand-ink hover:underline"
                                  >
                                    {t('common.viewDetails')} →
                                  </Link>
                                )}
                                {rec.url && /^https?:\/\//i.test(rec.url) && (
                                  <a
                                    href={rec.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-accent hover:underline"
                                  >
                                    <span>Apply</span>
                                    <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Optional RAG sources (no raw government URLs — link on Apply button only) */}
                    {msg.sources?.length > 0 && (
                      <div className="mt-2 rounded-[4px] border border-line bg-raised/60 p-2 text-left">
                        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
                          Sources
                        </p>
                        <ul className="mt-1 space-y-1">
                          {msg.sources.map((src, idx) => (
                            <li key={idx} className="text-[10.5px] text-muted">
                              <span>
                                {src.scheme_name || src.title}
                                {src.state ? ` (${src.state})` : ''}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Suggested quick questions on fresh chat */}
            {messages.length === 1 && suggested.length > 0 && !loading && (
              <div className="space-y-1.5 pt-1">
                <p className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-faint">
                  <Sparkles className="h-2.5 w-2.5 text-accent" />
                  <span>Quick questions</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggested.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="rounded-[3px] border border-line bg-surface px-2.5 py-1.5 text-left text-[11px] leading-snug text-ink transition-colors hover:border-brand/50 hover:bg-raised hover:text-brand-ink"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="flex items-center gap-2 text-[11px] text-muted">
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface text-brand-ink">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-[4px] border border-line bg-surface px-3 py-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-ink" />
                  <span>{t('common.loading', 'Thinking...')}</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-line bg-surface p-3"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('assistant.placeholder', 'Ask about any scheme...')}
                disabled={loading}
                className="gov-input flex-1 py-2 text-[13px]"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label={t('assistant.send', 'Send')}
                className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[3px] bg-brand text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 line-clamp-1 text-[9.5px] text-faint">
              {t('assistant.disclaimer')}
            </p>
          </form>
        </section>
      )}

      {/* Floating Robot Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close assistant chat' : 'Open assistant chat'}
        aria-expanded={isOpen}
        title={isOpen ? 'Close assistant' : 'Ask JanSetu AI'}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-brand text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl active:scale-95"
      >
        {isOpen ? (
          <X className="h-6 w-6 transition-transform duration-200" />
        ) : (
          <>
            <Bot className="h-7 w-7 transition-transform duration-200 group-hover:scale-110" />
            <span
              className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-brand bg-emerald-400"
              aria-hidden="true"
            />
          </>
        )}
      </button>
    </div>
  );
}

export default FloatingRagChat;
