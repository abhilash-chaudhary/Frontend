import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  GitCompare,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';
import { evaluateAllSchemes } from '../../services/eligibilityService';
import { ProfileProgressCard } from '../../components/profile/ProfileProgressCard';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { NotificationCard } from '../../components/notifications/NotificationCard';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { formatNumberLocale } from '../../utils/formatters';

function SectionTitle({ title, action }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-line pb-3">
      <h2 className="font-display text-[24px] font-normal leading-tight text-ink">{title}</h2>
      {action}
    </div>
  );
}

export function DashboardPage() {
  const { t } = useTranslation();
  const { user, profileCompletion } = useAuth();
  const { schemes, savedIds, applications, notifications, recentlyViewedIds, markNotifRead } =
    usePortal();
  const { language } = useLanguage();

  const evaluations = useMemo(
    () => evaluateAllSchemes(schemes, user?.profile),
    [schemes, user?.profile]
  );

  const counts = useMemo(() => {
    const map = { eligible: 0, possibly_eligible: 0, more_info_required: 0, not_eligible: 0 };
    evaluations.forEach((e) => {
      map[e.evaluation.status] = (map[e.evaluation.status] || 0) + 1;
    });
    return map;
  }, [evaluations]);

  const recommendedList = useMemo(() => {
    if (profileCompletion.status === 'incomplete') {
      return schemes.filter((s) => s.featured).slice(0, 3).map((scheme) => ({ scheme, evaluation: null }));
    }
    return evaluations
      .filter((e) => e.evaluation.status === 'eligible' || e.evaluation.status === 'possibly_eligible')
      .slice(0, 3);
  }, [evaluations, profileCompletion.status, schemes]);

  const recentlyViewed = useMemo(
    () => recentlyViewedIds.map((id) => schemes.find((s) => s.id === id)).filter(Boolean).slice(0, 3),
    [recentlyViewedIds, schemes]
  );

  const eligibilityChartData = [
    { name: t('eligibility.eligible'), value: counts.eligible, color: '#2A8859' },
    { name: t('eligibility.possibly_eligible'), value: counts.possibly_eligible, color: '#BF5827' },
    { name: t('eligibility.more_info_required'), value: counts.more_info_required, color: '#6C9183' },
    { name: t('eligibility.not_eligible'), value: counts.not_eligible, color: '#A99F8C' },
  ];

  const categoryChartData = useMemo(() => {
    const map = {};
    schemes.forEach((s) => {
      map[s.category] = (map[s.category] || 0) + 1;
    });
    return Object.entries(map)
      .slice(0, 6)
      .map(([cat, count]) => ({
        name: t(`categories.${cat}`).split(' ')[0],
        count,
      }));
  }, [schemes, t]);

  const kpis = [
    {
      label: t('dashboard.eligibleCount'),
      value:
        profileCompletion.status === 'incomplete'
          ? '—'
          : formatNumberLocale(counts.eligible, language),
      icon: CheckCircle2,
      accent: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: t('dashboard.totalRecommended'),
      value:
        profileCompletion.status === 'incomplete'
          ? '—'
          : formatNumberLocale(counts.eligible + counts.possibly_eligible, language),
      icon: Sparkles,
      accent: 'text-accent',
    },
    {
      label: t('dashboard.savedCount'),
      value: formatNumberLocale(savedIds.length, language),
      icon: Bookmark,
      accent: 'text-brand-ink',
    },
    {
      label: t('dashboard.applicationsCount'),
      value: formatNumberLocale(applications.length, language),
      icon: ClipboardCheck,
      accent: 'text-muted',
    },
  ];

  const quickActions = [
    {
      to: '/dashboard/complete-profile',
      label: t('dashboard.menu.completeProfile'),
      desc: 'Keep eligibility rules accurate',
      icon: UserCheck,
    },
    {
      to: '/dashboard/recommended',
      label: t('dashboard.menu.recommended'),
      desc: 'Schemes matched to your profile',
      icon: Sparkles,
    },
    {
      to: '/dashboard/compare',
      label: t('dashboard.menu.compare'),
      desc: 'Place schemes side by side',
      icon: GitCompare,
    },
    {
      to: '/dashboard/applications',
      label: t('dashboard.menu.applications'),
      desc: 'Track applications and references',
      icon: ClipboardCheck,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={t('dashboard.welcome', { name: user?.name })}
        description={t('brand.tagline')}
        actions={
          <>
            <Link to="/schemes">
              <Button variant="outline" size="sm">
                {t('dashboard.menu.browseAll')}
              </Button>
            </Link>
            <Link to="/dashboard/assistant">
              <Button variant="primary" size="sm">
                <Bot className="h-3.5 w-3.5" />
                {t('dashboard.menu.assistant')}
              </Button>
            </Link>
          </>
        }
      />

      <ProfileProgressCard completion={profileCompletion} />

      {/* KPI strip */}
      <div className="grid border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-surface p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.12em] text-muted">
                  {kpi.label}
                </span>
                <Icon className={`h-3.5 w-3.5 ${kpi.accent}`} strokeWidth={1.75} />
              </div>
              <p className="mt-3 font-display text-[40px] font-normal leading-none tracking-[-0.02em] text-ink">
                {kpi.value}
              </p>
              <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                Ref. {String(idx + 1).padStart(2, '0')}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick actions */}
      <section>
        <SectionTitle title={t('dashboard.quickActionsTitle')} />
        <div className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex flex-col justify-between gap-5 border-b border-r border-line bg-surface p-5 transition-colors hover:bg-raised/60"
              >
                <div className="flex items-start justify-between">
                  <Icon className="h-4 w-4 text-brand-ink" strokeWidth={1.5} />
                  <span className="font-mono text-[8.5px] text-faint">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-ink group-hover:text-brand-ink">
                    {action.label}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{action.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recommended schemes */}
      <section>
        <SectionTitle
          title={
            profileCompletion.status === 'incomplete'
              ? t('home.featuredTitle')
              : t('dashboard.recommendedSectionTitle')
          }
          action={
            <Link
              to="/dashboard/recommended"
              className="inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-brand-ink transition-colors hover:text-ink"
            >
              {t('common.view')}
              <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {recommendedList.map(({ scheme, evaluation }) => (
            <SchemeCard key={scheme.id} scheme={scheme} evaluation={evaluation} />
          ))}
        </div>
      </section>

      {/* Analytics */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
              {t('dashboard.chartTitle')}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
              Live profile
            </span>
          </div>
          <div className="p-5">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eligibilityChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={84}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {eligibilityChartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'rgb(var(--surface))',
                      border: '1px solid rgb(var(--line))',
                      borderRadius: '2px',
                      fontSize: '11px',
                      color: 'rgb(var(--ink))',
                    }}
                    itemStyle={{ color: 'rgb(var(--ink))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-4">
              {eligibilityChartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-[10.5px] text-muted">{item.name}</span>
                  </span>
                  <strong className="font-mono text-[10px] font-medium text-ink">{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
              {t('dashboard.categoryChartTitle')}
            </h3>
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
              Catalogue
            </span>
          </div>
          <div className="p-5">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} barCategoryGap="32%">
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 9.5, fill: 'rgb(var(--muted))' }}
                    axisLine={{ stroke: 'rgb(var(--line))' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 9.5, fill: 'rgb(var(--faint))' }}
                    axisLine={false}
                    tickLine={false}
                    width={26}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgb(var(--raised))' }}
                    contentStyle={{
                      background: 'rgb(var(--surface))',
                      border: '1px solid rgb(var(--line))',
                      borderRadius: '2px',
                      fontSize: '11px',
                      color: 'rgb(var(--ink))',
                    }}
                  />
                  <Bar dataKey="count" fill="#20644E" radius={[1, 1, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 border-t border-line pt-4">
              <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-faint">
                Distribution of catalogue schemes by category
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recently viewed & notifications */}
      <section className="grid gap-8 lg:grid-cols-12">
        {recentlyViewed.length > 0 && (
          <div className="lg:col-span-6">
            <SectionTitle title={t('dashboard.recentlyViewedTitle')} />
            <div className="space-y-4">
              {recentlyViewed.map((s) => (
                <SchemeCard key={s.id} scheme={s} viewMode="list" />
              ))}
            </div>
          </div>
        )}

        <div className={recentlyViewed.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'}>
          <SectionTitle
            title={t('dashboard.latestNotificationsTitle')}
            action={
              <Link
                to="/dashboard/notifications"
                className="inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-brand-ink transition-colors hover:text-ink"
              >
                {t('common.view')}
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            }
          />
          <div className="space-y-4">
            {notifications.slice(0, 3).map((n) => (
              <NotificationCard key={n.id} notification={n} onMarkRead={markNotifRead} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
