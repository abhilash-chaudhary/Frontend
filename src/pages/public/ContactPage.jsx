import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Clock, Mail, MapPin, Send } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export function ContactPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(t('contact.sentSuccess'));
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* Masthead */}
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-12 sm:py-16">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-accent" aria-hidden="true" />
              <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
                Public correspondence
              </span>
            </div>
            <h1 className="mt-5 max-w-3xl font-display text-[38px] font-normal leading-[1.04] tracking-[-0.025em] text-ink sm:text-[54px]">
              {t('contact.title')}
            </h1>
            <p className="mt-4 max-w-xl text-[14px] leading-7 text-muted">
              {t('contact.subtitle')}
            </p>
          </div>
        </section>

        <div className="gov-container py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Form */}
            <div className="lg:col-span-7">
              <form onSubmit={handleSubmit} className="border border-line bg-surface">
                <div className="border-b border-line px-6 py-4">
                  <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-ink">
                    Send a message
                  </h2>
                  <p className="mt-1 text-[11px] text-muted">
                    Fields marked with an asterisk are required.
                  </p>
                </div>

                <div className="space-y-5 p-6 sm:p-8">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label={t('contact.nameLabel')}
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    <Input
                      label={t('contact.emailLabel')}
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>

                  <Input
                    label={t('contact.subjectLabel')}
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />

                  <div>
                    <label className="gov-label">
                      <span>{t('contact.messageLabel')}</span>
                      <span className="ml-1 text-accent" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="gov-input"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                    <p className="max-w-xs font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-faint">
                      Response within two working days
                    </p>
                    <Button type="submit" variant="primary" size="lg">
                      <Send className="h-3.5 w-3.5" />
                      {t('contact.sendBtn')}
                    </Button>
                  </div>
                </div>
              </form>
            </div>

            {/* Details */}
            <div className="lg:col-span-5">
              <div className="bg-forest-950 p-6 text-white sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="h-px w-7 bg-accent" aria-hidden="true" />
                  <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/40">
                    Citizen support
                  </span>
                </div>

                <h2 className="mt-4 font-display text-[26px] font-normal leading-tight text-white">
                  {t('contact.helplineTitle')}
                </h2>

                <ul className="mt-7 border-t border-white/10">
                  <li className="flex items-start gap-3.5 border-b border-white/10 py-4">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-white/40" strokeWidth={1.5} />
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">
                        Hours
                      </p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/75">
                        {t('contact.helplineHours')}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5 border-b border-white/10 py-4">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-white/40" strokeWidth={1.5} />
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">
                        Email
                      </p>
                      <p className="mt-1 text-[12.5px] font-medium text-white/85">
                        support@jansetu.gov.in
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5 border-b border-white/10 py-4">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/40" strokeWidth={1.5} />
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">
                        Office
                      </p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/75">
                        {t('contact.officeLabel')}
                      </p>
                    </div>
                  </li>
                </ul>

                <p className="mt-6 font-mono text-[8px] uppercase leading-relaxed tracking-[0.11em] text-white/25">
                  For application status or document queries, contact the implementing department
                  listed on the scheme page.
                </p>
              </div>

              <div className="mt-5 border border-line bg-surface p-5">
                <p className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                  Before you write
                </p>
                <ul className="mt-3 space-y-2.5">
                  {[
                    'Include the scheme name or scheme ID.',
                    'Never share Aadhaar, bank or OTP details.',
                    'For official grievances, use the department portal.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-muted">
                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
