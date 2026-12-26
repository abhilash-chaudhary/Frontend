import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Edit3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { EMPTY_PROFILE } from '../../data/mockUsers';
import { ProfileProgressCard } from '../../components/profile/ProfileProgressCard';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { formatCurrencyINR, formatDateLocale } from '../../utils/formatters';

export function MyProfilePage() {
  const { t } = useTranslation();
  const { user, profileCompletion } = useAuth();
  const { language } = useLanguage();
  const profile = { ...EMPTY_PROFILE, ...(user?.profile || {}) };

  const optionKeys = {
    Male: 'male',
    Female: 'female',
    Other: 'other',
    'Prefer not to say': 'preferNot',
    Single: 'single',
    Married: 'married',
    Widowed: 'widowed',
    Divorced: 'divorced',
    'Below Class 10': 'below10',
    'Class 10': 'class10',
    'Class 12': 'class12',
    Diploma: 'diploma',
    Undergraduate: 'undergraduate',
    Postgraduate: 'postgraduate',
    'Currently Enrolled': 'pursuing',
    Pursuing: 'pursuing',
    Completed: 'completed',
    Nuclear: 'nuclear',
    Joint: 'joint',
    Employed: 'employed',
    'Self-Employed': 'selfEmployed',
    Unemployed: 'unemployed',
    Student: 'student',
    Farmer: 'farmer',
    Retired: 'retired',
    'Business Owner': 'businessOwner',
    General: 'general',
    OBC: 'obc',
    SC: 'sc',
    ST: 'st',
    EWS: 'ews',
    Rural: 'rural',
    Urban: 'urban',
  };

  const formatValue = (value) => {
    if (value === undefined || value === null || value === '') return '—';
    if (value === true) return t('common.yes');
    if (value === false) return t('common.no');
    const key = optionKeys[value];
    return key ? t(`profile.options.${key}`) : value;
  };

  const sections = [
    {
      title: t('profile.steps.1'),
      rows: [
        [t('profile.fields.fullName'), profile.personal?.fullName],
        [t('profile.fields.dob'), formatDateLocale(profile.personal?.dob, language)],
        [t('profile.fields.gender'), profile.personal?.gender],
        [t('profile.fields.maritalStatus'), profile.personal?.maritalStatus],
        [t('profile.fields.nationality'), profile.personal?.nationality],
      ],
    },
    {
      title: t('profile.steps.2'),
      rows: [
        [t('profile.fields.highestQualification'), profile.education?.highestQualification],
        [t('profile.fields.currentEducationStatus'), profile.education?.currentEducationStatus],
        [t('profile.fields.isStudent'), profile.education?.isStudent],
        [t('profile.fields.courseName'), profile.education?.courseName],
        [t('profile.fields.institutionName'), profile.education?.institutionName],
      ],
    },
    {
      title: t('profile.steps.3'),
      rows: [
        [t('profile.fields.familyMembers'), profile.family?.familyMembers],
        [t('profile.fields.familyStructure'), profile.family?.familyStructure],
        [t('profile.fields.dependents'), profile.family?.dependents],
        [t('profile.fields.rationCardType'), profile.family?.rationCardType],
      ],
    },
    {
      title: t('profile.steps.4'),
      rows: [
        [
          t('profile.fields.annualIncome'),
          profile.financial?.annualIncome
            ? formatCurrencyINR(profile.financial.annualIncome, language)
            : '—',
        ],
        [t('profile.fields.incomeSource'), profile.financial?.incomeSource],
        [t('profile.fields.occupation'), profile.financial?.occupation],
        [t('profile.fields.employmentStatus'), profile.financial?.employmentStatus],
        [t('profile.fields.isFarmer'), profile.financial?.isFarmer],
      ],
    },
    {
      title: t('profile.steps.5'),
      rows: [
        [t('profile.fields.category'), profile.social?.category],
        [t('profile.fields.hasCategoryCertificate'), profile.social?.hasCategoryCertificate],
        [t('profile.fields.hasDisability'), profile.social?.hasDisability],
      ],
    },
    {
      title: t('profile.steps.6'),
      rows: [
        [t('profile.fields.state'), profile.address?.state],
        [t('profile.fields.district'), profile.address?.district],
        [t('profile.fields.city'), profile.address?.city],
        [t('profile.fields.pinCode'), profile.address?.pinCode],
        [t('profile.fields.areaType'), profile.address?.areaType],
        [t('profile.fields.residentialAddress'), profile.address?.residentialAddress],
      ],
    },
    {
      title: t('profile.steps.7'),
      rows: [
        [t('profile.fields.hasBankAccount'), profile.additional?.hasBankAccount],
        [t('profile.fields.hasAadhaar'), profile.additional?.hasAadhaar],
        [t('profile.fields.hasIncomeCertificate'), profile.additional?.hasIncomeCertificate],
        [t('profile.fields.notes'), profile.additional?.notes],
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Profile record"
        title={t('profile.viewTitle')}
        description={`${user?.email || '—'} · ${user?.mobile || '—'} · ${user?.userId || ''}`}
        actions={
          <Link to="/dashboard/complete-profile">
            <Button variant="primary">
              <Edit3 className="h-3.5 w-3.5" />
              {t('dashboard.updateProfileBtn')}
            </Button>
          </Link>
        }
      />

      <ProfileProgressCard completion={profileCompletion} />

      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((section, idx) => (
          <div key={section.title} className="border border-line bg-surface">
            <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
              <span className="font-mono text-[9px] font-medium tracking-label text-accent">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-ink">
                {section.title}
              </h2>
            </div>
            <dl className="divide-y divide-line">
              {section.rows.map(([label, val]) => (
                <div key={label} className="flex items-start justify-between gap-4 px-5 py-2.5">
                  <dt className="text-[11.5px] text-muted">{label}</dt>
                  <dd className="max-w-[60%] text-right text-[11.5px] font-medium leading-relaxed text-ink">
                    {formatValue(val)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
