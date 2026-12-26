import { useTranslation } from 'react-i18next';
import { RotateCcw } from 'lucide-react';
import { SCHEME_CATEGORIES } from '../../data/mockSchemes';
import { ALL_STATES } from '../../data/indiaLocations';
import { Select } from '../common/Select';

export function FilterPanel({ filters, onChange, onClear, isAuthenticated }) {
  const { t } = useTranslation();

  const update = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <aside className="border border-line bg-surface p-5">
      <div className="mb-5 flex items-center justify-between border-b border-line pb-3.5">
        <h3 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-ink">
          {t('schemes.filters')}
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent"
        >
          <RotateCcw className="h-2.5 w-2.5" />
          <span>{t('common.clearAll')}</span>
        </button>
      </div>

      <div className="space-y-4">
        <Select
          label={t('schemes.govType')}
          value={filters.govType}
          onChange={(e) => update('govType', e.target.value)}
          options={[
            { value: 'All', label: t('common.all') },
            { value: 'Central', label: t('common.central') },
            { value: 'State', label: t('common.state') },
          ]}
        />

        <Select
          label={t('schemes.state')}
          value={filters.state}
          onChange={(e) => update('state', e.target.value)}
          options={[
            { value: 'All', label: t('common.all') },
            ...ALL_STATES.map((s) => ({ value: s, label: s })),
          ]}
        />

        <Select
          label={t('schemes.category')}
          value={filters.category}
          onChange={(e) => update('category', e.target.value)}
          options={[
            { value: 'All', label: t('common.all') },
            ...SCHEME_CATEGORIES.map((c) => ({ value: c.id, label: t(c.key) })),
          ]}
        />

        <Select
          label={t('profile.fields.gender')}
          value={filters.gender}
          onChange={(e) => update('gender', e.target.value)}
          options={[
            { value: 'All', label: t('common.all') },
            { value: 'Female', label: t('profile.options.female') },
            { value: 'Male', label: t('profile.options.male') },
          ]}
        />

        <Select
          label={t('schemes.incomeMax')}
          value={filters.incomeRange}
          onChange={(e) => update('incomeRange', e.target.value)}
          options={[
            { value: 'All', label: t('common.all') },
            { value: '250000', label: '≤ ₹2,50,000' },
            { value: '500000', label: '≤ ₹5,00,000' },
            { value: '800000', label: '≤ ₹8,00,000' },
          ]}
        />

        <Select
          label={t('profile.fields.employmentStatus')}
          value={filters.employment}
          onChange={(e) => update('employment', e.target.value)}
          options={[
            { value: 'All', label: t('common.all') },
            { value: 'Student', label: t('profile.options.student') },
            { value: 'Farmer', label: t('profile.options.farmer') },
            { value: 'Self-Employed', label: t('profile.options.selfEmployed') },
            { value: 'Unemployed', label: t('profile.options.unemployed') },
          ]}
        />

        {isAuthenticated && (
          <div className="border-t border-line pt-4">
            <Select
              label={t('schemes.eligibilityFilter')}
              value={filters.eligibility}
              onChange={(e) => update('eligibility', e.target.value)}
              options={[
                { value: 'All', label: t('common.all') },
                { value: 'eligible', label: t('eligibility.eligible') },
                { value: 'possibly_eligible', label: t('eligibility.possibly_eligible') },
                { value: 'more_info_required', label: t('eligibility.more_info_required') },
                { value: 'not_eligible', label: t('eligibility.not_eligible') },
              ]}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
