import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Globe, Landmark, ShieldCheck } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/common/Button';

export function AboutPage() {
  const { t } = useTranslation();

  const principles = [
    { icon: CheckCircle2, text: t('about.p1') },
    { icon: Globe, text: t('about.p2') },
    { icon: ShieldCheck, text: t('about.p3') },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* Masthead */}
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-12 sm:py-16">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-accent" aria-hidden="true" />
                  <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
                    About the platform
                  </span>
                </div>
                <h1 className="mt-5 max-w-3xl font-display text-[38px] font-normal leading-[1.04] tracking-[-0.025em] text-ink sm:text-[56px]">
                  {t('about.title')}
                </h1>
                <p className="mt-5 max-w-2xl text-[14.5px] leading-7 text-muted sm:text-[16px]">
                  {t('about.subtitle')}
                </p>
              </div>

              <div className="lg:col-span-4">
                <div className="border border-line bg-canvas p-5">
                  <div className="mb-4 flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center bg-brand text-white">
                      <Landmark className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <div>
                      <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                        Public institution
                      </p>
                      <p className="mt-0.5 font-display text-[16px] text-ink">JanSetu</p>
                    </div>
                  </div>
                  <dl className="divide-y divide-line border-t border-line">
                    {[
                      ['Mandate', 'Scheme discovery'],
                      ['Languages', '7'],
                      ['Catalogue', 'Central & State'],
                      ['Status', 'Independent demo'],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between gap-3 py-2">
                        <dt className="text-[10.5px] text-muted">{label}</dt>
                        <dd className="font-mono text-[9px] uppercase tracking-[0.08em] text-ink">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="border-b border-line py-14 sm:py-20">
          <div className="gov-container grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[9px] font-medium tracking-label text-accent">01</span>
                <span className="h-px w-7 bg-line" aria-hidden="true" />
                <span className="eyebrow">Mission</span>
              </div>
              <h2 className="mt-4 font-display text-[30px] font-normal leading-[1.1] text-ink sm:text-[38px]">
                {t('about.missionTitle')}
              </h2>
            </div>
            <div className="lg:col-span-8">
              <p className="max-w-2xl font-display text-[22px] font-normal leading-[1.5] text-ink sm:text-[26px]">
                {t('about.missionText')}
              </p>
              <div className="mt-8 grid gap-0 border-t border-line sm:grid-cols-3">
                {[
                  ['One index', 'A single, legible catalogue for welfare schemes.'],
                  ['Plain language', 'Clear descriptions in the citizen’s language.'],
                  ['Official links', 'Every action routes to the authoritative portal.'],
                ].map(([title, desc], idx) => (
                  <div
                    key={title}
                    className={`border-b border-line py-4 sm:border-b-0 ${
                      idx > 0 ? 'sm:border-l sm:border-line sm:pl-5' : 'sm:pr-5'
                    }`}
                  >
                    <p className="font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-ink">
                      {title}
                    </p>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="border-b border-line bg-raised py-14 sm:py-20">
          <div className="gov-container">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[9px] font-medium tracking-label text-accent">02</span>
              <span className="h-px w-7 bg-line" aria-hidden="true" />
              <span className="eyebrow">{t('about.principlesTitle')}</span>
            </div>

            <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
              {principles.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="bg-surface p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center border border-line text-brand-ink">
                        <Icon className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                      <span className="font-mono text-[9px] text-faint">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-6 font-display text-[18px] font-normal leading-[1.55] text-ink">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Editorial quote band */}
        <section className="bg-forest-950 py-14 text-white sm:py-20">
          <div className="gov-container grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-accent" aria-hidden="true" />
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/40">
                  Public trust
                </span>
              </div>
              <p className="mt-5 font-display text-[28px] font-normal leading-[1.25] text-white/90 sm:text-[38px]">
                “Welfare works best when the citizen can find the scheme, understand the rule, and
                reach the official application without guesswork.”
              </p>
              <p className="mt-6 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/35">
                Editorial note · JanSetu platform
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-white/10 bg-white/[0.03] p-6">
                <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-white/40">
                  What we do not do
                </p>
                <ul className="mt-4 divide-y divide-white/10">
                  {[
                    'We do not accept or process applications.',
                    'We do not verify documents.',
                    'We do not replace official notifications.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 py-3 text-[11.5px] leading-relaxed text-white/60">
                      <span className="mt-1 h-1 w-1 shrink-0 bg-accent" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 sm:py-16">
          <div className="gov-container flex flex-col items-start justify-between gap-6 border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-9">
            <div>
              <h2 className="font-display text-[26px] font-normal leading-tight text-ink">
                Start with the scheme index
              </h2>
              <p className="mt-1.5 text-[12.5px] text-muted">
                Browse the catalogue or create an account for eligibility-based recommendations.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/schemes">
                <Button variant="primary">
                  {t('nav.browseSchemes')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline">{t('nav.contact')}</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
