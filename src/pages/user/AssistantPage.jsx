import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bot, ExternalLink, Info, Loader2, Send, Sparkles, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { assistantService } from '../../services/assistantService';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';

export function AssistantPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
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
    t('assistant.q4'),
    t('assistant.q5'),
  ];

  const handleSend = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const reply = await assistantService.sendMessage({ query, lang: language });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply.text,
          recommendations: reply.recommendations,
          includeDocuments: reply.includeDocuments,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Assistance desk"
        title={t('assistant.title')}
        description={t('assistant.subtitle')}
      />

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Chat */}
        <div className="lg:col-span-8">
          <div className="flex h-[560px] flex-col border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line bg-raised px-5 py-3">
              <span className="inline-flex items-center gap-2 font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                <span className="h-1 w-1 rounded-full bg-emerald-500" />
                JanSetu assistant · Session active
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                Not a government office
              </span>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center border ${
                        isUser
                          ? 'border-ink bg-ink text-canvas'
                          : 'border-line bg-raised text-brand-ink'
                      }`}
                    >
                      {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </div>

                    <div className={`max-w-[86%] ${isUser ? 'text-right' : ''}`}>
                      <p className="mb-1.5 font-mono text-[7.5px] font-medium uppercase tracking-[0.12em] text-faint">
                        {isUser ? 'You' : 'JanSetu assistant'}
                      </p>

                      <div
                        className={`inline-block border px-4 py-3 text-left text-[12.5px] leading-relaxed ${
                          isUser
                            ? 'border-ink bg-ink text-canvas'
                            : 'border-line bg-canvas text-ink'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {msg.recommendations?.length > 0 && (
                        <div className="mt-3 space-y-2.5 text-left">
                          {msg.recommendations.map((rec) => (
                            <div key={rec.id} className="border border-line bg-surface p-3.5">
                              <Link
                                to={`/schemes/${rec.id}`}
                                className="font-display text-[15px] font-normal leading-snug text-ink transition-colors hover:text-brand-ink"
                              >
                                {rec.title}
                              </Link>
                              <p className="mt-0.5 text-[10px] text-muted">{rec.department}</p>
                              <p className="mt-1.5 text-[11px] font-medium text-accent">
                                {rec.benefitsSummary}
                              </p>
                              {msg.includeDocuments && (
                                <ul className="mt-2 space-y-1 border-t border-line pt-2">
                                  {rec.requiredDocuments.map((d, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 text-[10.5px] leading-relaxed text-muted"
                                    >
                                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" aria-hidden="true" />
                                      {d}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <div className="mt-2.5 flex items-center gap-4 border-t border-line pt-2.5">
                                <Link
                                  to={`/schemes/${rec.id}`}
                                  className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-brand-ink hover:underline"
                                >
                                  {t('common.viewDetails')} →
                                </Link>
                                <a
                                  href={rec.officialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
                                >
                                  <span>Official</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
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

        {/* Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="border border-line bg-surface">
            <div className="border-b border-line bg-raised px-5 py-3">
              <h2 className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                Suggested questions
              </h2>
            </div>
            <div className="divide-y divide-line">
              {suggested.map((q, idx) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="group flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-raised/60"
                >
                  <span className="pt-0.5 font-mono text-[8.5px] text-faint">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-[11.5px] leading-relaxed text-ink group-hover:text-brand-ink">
                    {q}
                  </span>
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2.5 border border-amber-200/80 bg-amber-50/70 p-3.5 text-[11px] leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('assistant.disclaimer')}</span>
          </div>

          <div className="border border-line bg-canvas p-4">
            <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
              How to use this desk
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              Ask in your selected language. Answers are drawn from the scheme catalogue and
              eligibility rules. Always confirm on the official portal before applying.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
