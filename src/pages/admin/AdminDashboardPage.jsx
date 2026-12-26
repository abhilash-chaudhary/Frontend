import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Bell,
  Edit3,
  ExternalLink,
  FolderKanban,
  Globe,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Navbar } from '../../components/layout/Navbar';
import { usePortal } from '../../context/PortalContext';
import { authService } from '../../services/authService';
import { schemeService } from '../../services/schemeService';
import { notificationService } from '../../services/notificationService';
import { SCHEME_CATEGORIES } from '../../data/mockSchemes';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { ResponsiveTable } from '../../components/common/ResponsiveTable';

const EMPTY_SCHEME_FORM = {
  title: '',
  department: '',
  category: 'education',
  governmentType: 'Central',
  state: 'All',
  status: 'Active',
  shortDescription: '',
  benefitsSummary: '',
  officialUrl: 'https://www.india.gov.in/',
  applicationDeadline: 'Ongoing',
  maxAnnualIncome: '',
  minAge: '',
  maxAge: '',
  hiTitle: '',
  hiDescription: '',
};

export function AdminDashboardPage() {
  const { t } = useTranslation();
  const { schemes, refreshSchemes, refreshNotifications } = usePortal();
  const [section, setSection] = useState('overview');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SCHEME_FORM);
  const [broadcast, setBroadcast] = useState({ type: 'announcement', title: '', message: '' });

  const userStats = useMemo(() => authService.getAllDemoUserStats(), []);

  const navItems = [
    { id: 'overview', label: t('admin.nav.overview'), icon: LayoutDashboard },
    { id: 'schemes', label: t('admin.nav.schemes'), icon: FolderKanban },
    { id: 'add', label: t('admin.nav.addScheme'), icon: PlusCircle },
    { id: 'categories', label: t('admin.nav.categories'), icon: ListChecks },
    { id: 'rules', label: t('admin.nav.rules'), icon: Shield },
    { id: 'translations', label: t('admin.nav.translations'), icon: Globe },
    { id: 'users', label: t('admin.nav.users'), icon: Users },
    { id: 'notifications', label: t('admin.nav.notifications'), icon: Bell },
  ];

  const startEdit = (scheme) => {
    setEditingId(scheme.id);
    setForm({
      title: scheme.title,
      department: scheme.department,
      category: scheme.category,
      governmentType: scheme.governmentType,
      state: scheme.state || 'All',
      status: scheme.status || 'Active',
      shortDescription: scheme.shortDescription,
      benefitsSummary: scheme.benefitsSummary,
      officialUrl: scheme.officialUrl,
      applicationDeadline: scheme.applicationDeadline,
      maxAnnualIncome: scheme.eligibilityRules?.maxAnnualIncome || '',
      minAge: scheme.eligibilityRules?.minAge || '',
      maxAge: scheme.eligibilityRules?.maxAge || '',
      hiTitle: scheme.translations?.hi?.title || '',
      hiDescription: scheme.translations?.hi?.shortDescription || '',
    });
    setSection('add');
  };

  const handleSaveScheme = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      department: form.department,
      category: form.category,
      governmentType: form.governmentType,
      state: form.governmentType === 'Central' ? 'All' : form.state,
      status: form.status,
      shortDescription: form.shortDescription,
      overview: form.shortDescription,
      benefitsSummary: form.benefitsSummary,
      benefits: [form.benefitsSummary],
      objectives: [form.shortDescription],
      requiredDocuments: ['Aadhaar Card', 'Bank Account Passbook'],
      applicationProcess: ['Apply online on the official government portal.'],
      applicationStartDate: new Date().toISOString().slice(0, 10),
      applicationDeadline: form.applicationDeadline || 'Ongoing',
      officialUrl: form.officialUrl,
      guidelinesUrl: form.officialUrl,
      featured: false,
      isNew: true,
      translations: form.hiTitle
        ? {
            hi: {
              title: form.hiTitle,
              department: form.department,
              shortDescription: form.hiDescription || form.shortDescription,
              benefitsSummary: form.benefitsSummary,
            },
          }
        : {},
      eligibilityRules: {
        minAge: form.minAge ? Number(form.minAge) : null,
        maxAge: form.maxAge ? Number(form.maxAge) : null,
        genders: ['All'],
        maxAnnualIncome: form.maxAnnualIncome ? Number(form.maxAnnualIncome) : null,
        categories: ['All'],
        educationLevels: ['All'],
        requireStudent: false,
        requireFarmer: false,
        requireDisability: false,
        employmentStatuses: ['All'],
        states: [form.governmentType === 'Central' ? 'All' : form.state],
        areaTypes: ['All'],
        summaryText: form.shortDescription,
      },
    };

    if (editingId) {
      await schemeService.updateScheme(editingId, payload);
      toast.success('Scheme updated');
    } else {
      await schemeService.createScheme(payload);
      toast.success('Scheme added');
    }

    await refreshSchemes();
    setEditingId(null);
    setForm(EMPTY_SCHEME_FORM);
    setSection('schemes');
  };

  const handleDeleteScheme = async (id) => {
    await schemeService.deleteScheme(id);
    await refreshSchemes();
    toast.success('Scheme deleted');
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    await notificationService.broadcastAdminNotification({
      type: broadcast.type,
      customTitle: broadcast.title,
      customMessage: broadcast.message,
    });
    await refreshNotifications();
    setBroadcast({ type: 'announcement', title: '', message: '' });
    toast.success(t('admin.broadcastBtn'));
  };

  const catChartData = SCHEME_CATEGORIES.map((c) => ({
    name: t(c.key).split(' ')[0],
    count: schemes.filter((s) => s.category === c.id).length,
  }));

  const stats = [
    {
      label: t('admin.stats.totalSchemes'),
      value: schemes.length,
      accent: 'text-ink',
    },
    {
      label: t('admin.stats.activeSchemes'),
      value: schemes.filter((s) => s.status === 'Active').length,
      accent: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: t('admin.stats.stateSchemes'),
      value: schemes.filter((s) => s.governmentType === 'State').length,
      accent: 'text-accent',
    },
    {
      label: t('admin.stats.registeredUsers'),
      value: userStats.totalUsers,
      accent: 'text-brand-ink',
    },
  ];

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      <main className="gov-container py-8 sm:py-10">
        <PageHeader
          eyebrow="Administration console · Demo environment"
          title={t('admin.title')}
          description={t('admin.subtitle')}
          actions={
            <Button
              size="sm"
              variant="accent"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_SCHEME_FORM);
                setSection('add');
              }}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              {t('admin.nav.addScheme')}
            </Button>
          }
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Admin side rail */}
          <aside className="lg:col-span-3">
            <div className="border border-line bg-surface lg:sticky lg:top-[140px]">
              <div className="border-b border-line bg-raised px-4 py-3">
                <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-muted">
                  Console sections
                </p>
              </div>
              <nav className="divide-y divide-line" aria-label="Admin sections">
                {navItems.map((item, idx) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSection(item.id)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-l-2 border-l-brand bg-raised text-ink'
                          : 'border-l-2 border-l-transparent text-muted hover:bg-raised/60 hover:text-ink'
                      }`}
                    >
                      <span className="font-mono text-[8px] text-faint">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span className="text-[11.5px] font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="border-t border-line px-4 py-3">
                <p className="font-mono text-[7.5px] uppercase leading-relaxed tracking-[0.1em] text-faint">
                  Changes apply to the local demo catalogue only.
                </p>
              </div>
            </div>
          </aside>

          {/* Admin content */}
          <div className="space-y-6 lg:col-span-9">
            {section === 'overview' && (
              <>
                <div className="grid border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
                  {stats.map((stat, idx) => (
                    <div key={stat.label} className="bg-surface p-5">
                      <p className="font-mono text-[8.5px] font-medium uppercase leading-relaxed tracking-[0.1em] text-muted">
                        {stat.label}
                      </p>
                      <p className={`mt-3 font-display text-[38px] font-normal leading-none tracking-[-0.02em] ${stat.accent}`}>
                        {stat.value}
                      </p>
                      <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                        Ref. {String(idx + 1).padStart(2, '0')}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border border-line bg-surface">
                  <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                    <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                      {t('dashboard.categoryChartTitle')}
                    </h2>
                    <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                      All categories
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={catChartData} barCategoryGap="30%">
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
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="border border-line bg-surface p-5">
                    <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                      Quick action
                    </p>
                    <p className="mt-2 font-display text-[20px] font-normal text-ink">
                      {t('admin.nav.schemes')}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                      Review, edit or remove catalogue entries.
                    </p>
                    <Button className="mt-4" size="sm" variant="outline" onClick={() => setSection('schemes')}>
                      Open register
                    </Button>
                  </div>
                  <div className="border border-line bg-surface p-5">
                    <p className="font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                      Quick action
                    </p>
                    <p className="mt-2 font-display text-[20px] font-normal text-ink">
                      {t('admin.broadcastTitle')}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                      Publish an announcement to citizen notification desks.
                    </p>
                    <Button className="mt-4" size="sm" variant="outline" onClick={() => setSection('notifications')}>
                      Compose
                    </Button>
                  </div>
                </div>
              </>
            )}

            {section === 'schemes' && (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-[24px] font-normal text-ink">
                    {t('admin.nav.schemes')}
                  </h2>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
                    {schemes.length} records
                  </p>
                </div>
                <ResponsiveTable
                  data={schemes}
                  columns={[
                    {
                      key: 'title',
                      label: t('admin.form.title'),
                      render: (s) => (
                        <div>
                          <p className="text-[12px] font-medium text-ink">{s.title}</p>
                          <p className="mt-0.5 text-[10.5px] text-muted">{s.department}</p>
                        </div>
                      ),
                    },
                    {
                      key: 'type',
                      label: t('admin.form.govType'),
                      render: (s) => (
                        <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-muted">
                          {s.governmentType} ({s.state})
                        </span>
                      ),
                    },
                    {
                      key: 'status',
                      label: t('admin.form.status'),
                      render: (s) => (
                        <span className="border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.08em] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {s.status}
                        </span>
                      ),
                    },
                    {
                      key: 'actions',
                      label: 'Actions',
                      render: (s) => (
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/schemes/${s.id}`}
                            className="rounded-[2px] border border-line p-1.5 text-muted transition-colors hover:border-ink/30 hover:text-ink"
                            title="Preview"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            className="rounded-[2px] border border-line p-1.5 text-brand-ink transition-colors hover:border-ink/30 hover:bg-raised"
                            title={t('common.edit')}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteScheme(s.id)}
                            className="rounded-[2px] border border-line p-1.5 text-faint transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"
                            title={t('common.delete')}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ),
                    },
                  ]}
                />
              </div>
            )}

            {section === 'add' && (
              <form onSubmit={handleSaveScheme} className="border border-line bg-surface">
                <div className="border-b border-line bg-raised px-5 py-3.5">
                  <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    {editingId ? t('common.edit') : t('admin.nav.addScheme')}
                  </h2>
                </div>

                <div className="space-y-7 p-5 sm:p-6">
                  <div>
                    <p className="mb-3 font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                      01 · Classification
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={t('admin.form.title')}
                        required
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                      />
                      <Input
                        label={t('admin.form.department')}
                        required
                        value={form.department}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                      />
                      <Select
                        label={t('admin.form.category')}
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        options={SCHEME_CATEGORIES.map((c) => ({ value: c.id, label: t(c.key) }))}
                      />
                      <Select
                        label={t('admin.form.govType')}
                        value={form.governmentType}
                        onChange={(e) => setForm({ ...form, governmentType: e.target.value })}
                        options={['Central', 'State']}
                      />
                      {form.governmentType === 'State' && (
                        <Input
                          label={t('admin.form.state')}
                          value={form.state}
                          onChange={(e) => setForm({ ...form, state: e.target.value })}
                        />
                      )}
                      <Select
                        label={t('admin.form.status')}
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        options={['Active', 'Upcoming', 'Closed']}
                      />
                    </div>
                  </div>

                  <div className="border-t border-line pt-6">
                    <p className="mb-3 font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                      02 · Summary & source
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={t('admin.form.benefitsSummary')}
                        required
                        value={form.benefitsSummary}
                        onChange={(e) => setForm({ ...form, benefitsSummary: e.target.value })}
                      />
                      <Input
                        label={t('admin.form.officialUrl')}
                        type="url"
                        required
                        value={form.officialUrl}
                        onChange={(e) => setForm({ ...form, officialUrl: e.target.value })}
                      />
                    </div>
                    <div className="mt-4">
                      <label className="gov-label">
                        <span>{t('admin.form.shortDesc')}</span>
                        <span className="ml-1 text-accent" aria-hidden="true">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        className="gov-input"
                        value={form.shortDescription}
                        onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-line pt-6">
                    <p className="mb-3 font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                      03 · Eligibility & timeline
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={t('admin.form.deadline')}
                        value={form.applicationDeadline}
                        onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                      />
                      <Input
                        label={t('admin.form.maxIncome')}
                        type="number"
                        value={form.maxAnnualIncome}
                        onChange={(e) => setForm({ ...form, maxAnnualIncome: e.target.value })}
                      />
                      <Input
                        label={t('admin.form.minAge')}
                        type="number"
                        value={form.minAge}
                        onChange={(e) => setForm({ ...form, minAge: e.target.value })}
                      />
                      <Input
                        label={t('admin.form.maxAge')}
                        type="number"
                        value={form.maxAge}
                        onChange={(e) => setForm({ ...form, maxAge: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-line pt-6">
                    <p className="mb-3 font-mono text-[8px] font-medium uppercase tracking-micro text-faint">
                      04 · Hindi translation (optional)
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Hindi title (हिन्दी)"
                        value={form.hiTitle}
                        onChange={(e) => setForm({ ...form, hiTitle: e.target.value })}
                      />
                      <Input
                        label="Hindi short description"
                        value={form.hiDescription}
                        onChange={(e) => setForm({ ...form, hiDescription: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-raised/60 px-5 py-4">
                  <Button variant="outline" onClick={() => setSection('schemes')}>
                    {t('common.cancel')}
                  </Button>
                  <Button type="submit">{t('admin.form.saveScheme')}</Button>
                </div>
              </form>
            )}

            {section === 'categories' && (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-[24px] font-normal text-ink">
                    {t('admin.nav.categories')}
                  </h2>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
                    {SCHEME_CATEGORIES.length} categories
                  </p>
                </div>
                <div className="grid border-l border-t border-line sm:grid-cols-2">
                  {SCHEME_CATEGORIES.map((cat, idx) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 border-b border-r border-line bg-surface px-5 py-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[9px] text-faint">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[12px] font-medium text-ink">{t(cat.key)}</span>
                      </div>
                      <span className="border border-line bg-raised px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted">
                        {schemes.filter((s) => s.category === cat.id).length} schemes
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'rules' && (
              <div>
                <div className="mb-4">
                  <h2 className="font-display text-[24px] font-normal text-ink">
                    {t('admin.nav.rules')}
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Eligibility rules currently applied by the matching engine.
                  </p>
                </div>
                <div className="divide-y divide-line border border-line bg-surface">
                  {schemes.map((s, idx) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="pt-0.5 font-mono text-[9px] text-faint">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium text-ink">{s.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-muted">
                            {s.eligibilityRules?.summaryText}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => startEdit(s)}>
                        {t('common.edit')}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'translations' && (
              <div>
                <div className="mb-4">
                  <h2 className="font-display text-[24px] font-normal text-ink">
                    {t('admin.nav.translations')}
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">
                    Translation coverage across catalogue records.
                  </p>
                </div>
                <div className="divide-y divide-line border border-line bg-surface">
                  {schemes.map((s, idx) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="pt-0.5 font-mono text-[9px] text-faint">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-medium text-ink">{s.title}</p>
                          <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted">
                            Hindi: {s.translations?.hi?.title ? 'Verified' : 'Pending'} · Regional:{' '}
                            {Object.keys(s.translations || {}).join(', ') || 'en'}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => startEdit(s)}>
                        {t('common.edit')}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'users' && (
              <div>
                <div className="mb-4">
                  <h2 className="font-display text-[24px] font-normal text-ink">
                    {t('admin.nav.users')}
                  </h2>
                </div>
                <div className="grid border border-line bg-line sm:grid-cols-3">
                  {[
                    ['Total registered accounts', userStats.totalUsers],
                    ['Citizens', userStats.citizens],
                    ['Admins', userStats.admins],
                  ].map(([label, value], idx) => (
                    <div key={label} className="bg-surface p-5">
                      <p className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
                        {label}
                      </p>
                      <p className={`mt-3 font-display text-[36px] font-normal leading-none ${idx === 1 ? 'text-emerald-700 dark:text-emerald-400' : idx === 2 ? 'text-accent' : 'text-ink'}`}>
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 border border-line bg-surface px-5 py-4">
                  <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-faint">
                    Demo account registry · Data is local to this browser session and intended for
                    evaluation only.
                  </p>
                </div>
              </div>
            )}

            {section === 'notifications' && (
              <form onSubmit={handleBroadcast} className="border border-line bg-surface">
                <div className="border-b border-line bg-raised px-5 py-3.5">
                  <h2 className="font-mono text-[9px] font-medium uppercase tracking-micro text-ink">
                    {t('admin.broadcastTitle')}
                  </h2>
                </div>
                <div className="space-y-4 p-5 sm:p-6">
                  <Select
                    label="Type"
                    value={broadcast.type}
                    onChange={(e) => setBroadcast({ ...broadcast, type: e.target.value })}
                    options={[
                      { value: 'announcement', label: t('notifications.types.announcement') },
                      { value: 'new_scheme', label: t('notifications.types.new_scheme') },
                      { value: 'deadline_reminder', label: t('notifications.types.deadline_reminder') },
                    ]}
                  />
                  <Input
                    label="Title"
                    required
                    value={broadcast.title}
                    onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
                  />
                  <div>
                    <label className="gov-label">
                      <span>Message</span>
                      <span className="ml-1 text-accent" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      className="gov-input"
                      value={broadcast.message}
                      onChange={(e) => setBroadcast({ ...broadcast, message: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex justify-end border-t border-line bg-raised/60 px-5 py-4">
                  <Button type="submit">{t('admin.broadcastBtn')}</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
