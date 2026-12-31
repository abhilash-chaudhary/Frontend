import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bot, ExternalLink, Loader2, RotateCcw, Send, Sparkles, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { assistantService } from '../../services/assistantService';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { RichText } from '../../components/common/RichText';

export function AssistantPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: t('assistant.greeting'),
        recommendations: [],
      },
    ]);
  }, [language, t]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const suggested = [
    t('assistant.q1'),
    t('assistant.q2'),
    t('assistant.q3'),
  ].filter(Boolean);

  const handleReset = () => {
    setConversationId(null);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: t('assistant.greeting'),
        recommendations: [],
      },
    ]);
  };

  const handleSend = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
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
              : 'No response returned.'),
          ungrounded: reply.grounded === false,
          recommendations: reply.recommendations || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err?.response?.data?.message ||
            err?.message ||
            'Unable to reach the assistant right now. Please try again in a moment.',
          isError: true,
          recommendations: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Scheme Guide"
        title={t('assistant.title')}
        description="Ask questions about schemes in your preferred language and get helpful, verified answers."
        actions={
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New chat</span>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <div className="flex h-[540px] flex-col border border-line bg-surface">
            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center border ${
                        isUser
                          ? 'border-ink bg-ink text-canvas'
                          : 'border-line bg-raised text-brand-ink'
                      }`}
                    >
                      {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </div>

                    <div className={`max-w-[85%] ${isUser ? 'text-right' : ''}`}>
                      <div
                        className={`inline-block border px-4 py-3 text-left text-[13px] leading-relaxed ${
                          isUser
                            ? 'border-ink bg-ink text-canvas'
                            : msg.isError
                              ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200'
                              : 'border-line bg-canvas text-ink'
                        }`}
                      >
                        {isUser || msg.isError ? msg.text : <RichText text={msg.text} />}
                      </div>

                      {msg.recommendations?.length > 0 && (
                        <div className="mt-3 space-y-2.5 text-left">
                          {msg.recommendations.map((rec) => (
                            <div key={rec.id} className="border border-line bg-surface p-3.5">
                              <Link
                                to={`/schemes/${rec.id}`}
                                state={{ scheme: rec.scheme }}
                                className="font-display text-[16px] font-normal leading-snug text-ink transition-colors hover:text-brand-ink"
                              >
                                {rec.title}
                              </Link>
                              <p className="mt-0.5 text-[10.5px] text-muted">{rec.department}</p>
                              {rec.benefitsSummary && (
                                <p className="mt-1.5 line-clamp-2 text-[11.5px] text-muted">
                                  {rec.benefitsSummary}
                                </p>
                              )}
                              <div className="mt-2.5 flex items-center gap-4 border-t border-line pt-2">
                                <Link
                                  to={`/schemes/${rec.id}`}
                                  state={{ scheme: rec.scheme }}
                                  className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-brand-ink hover:underline"
                                >
                                  {t('common.viewDetails')} →
                                </Link>
                                {rec.url && /^https?:\/\//i.test(rec.url) && (
                                  <a
                                    href={rec.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-accent hover:underline"
                                  >
                                    <span>Apply</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-ink" />
                  <span>{t('common.loading')}</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-line bg-raised/60 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('assistant.placeholder')}
                className="gov-input flex-1 bg-surface"
              />
              <Button type="submit" disabled={!input.trim() || loading}>
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t('assistant.send')}</span>
              </Button>
            </form>
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="border border-line bg-surface">
            <div className="border-b border-line bg-raised px-5 py-3">
              <h2 className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                Suggested questions
              </h2>
            </div>
            <div className="divide-y divide-line">
              {suggested.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="group flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-raised/60"
                >
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                  <span className="flex-1 text-[12px] leading-relaxed text-ink group-hover:text-brand-ink">
                    {q}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
