import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EMPTY_PROFILE } from '../../data/mockUsers';
import { ALL_STATES, INDIA_STATES_DATA } from '../../data/indiaLocations';
import { computeProfileCompletion } from '../../services/eligibilityService';
import { FormStepper } from '../../components/profile/FormStepper';
import { PageHeader } from '../../components/common/PageHeader';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';

export function CompleteProfilePage() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState(() => ({
    ...EMPTY_PROFILE,
    ...(user?.profile || {}),
    personal: { ...EMPTY_PROFILE.personal, ...(user?.profile?.personal || {}) },
    education: { ...EMPTY_PROFILE.education, ...(user?.profile?.education || {}) },
    family: { ...EMPTY_PROFILE.family, ...(user?.profile?.family || {}) },
    financial: { ...EMPTY_PROFILE.financial, ...(user?.profile?.financial || {}) },
    social: { ...EMPTY_PROFILE.social, ...(user?.profile?.social || {}) },
    address: { ...EMPTY_PROFILE.address, ...(user?.profile?.address || {}) },
    additional: { ...EMPTY_PROFILE.additional, ...(user?.profile?.additional || {}) },
  }));

  const completion = computeProfileCompletion(formData);

  // Subtle local auto-save draft
  useEffect(() => {
    const timer = setTimeout(() => {
      if (user?.userId) {
        localStorage.setItem(`jansetu_draft_${user.userId}`, JSON.stringify(formData));
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [formData, user?.userId]);

  const setField = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
    setErrors((prev) => ({ ...prev, [`${section}.${field}`]: '' }));
  };

  const districts = formData.address.state
    ? Object.keys(INDIA_STATES_DATA[formData.address.state] || {})
    : [];
  const cities =
    formData.address.state && formData.address.district
      ? INDIA_STATES_DATA[formData.address.state]?.[formData.address.district] || []
      : [];

  const validateCurrentStep = () => {
    const nextErrors = {};
    if (currentStep === 1) {
      if (!formData.personal.fullName.trim()) nextErrors['personal.fullName'] = t('common.mandatory');
      if (!formData.personal.dob) nextErrors['personal.dob'] = t('common.mandatory');
      if (!formData.personal.gender) nextErrors['personal.gender'] = t('common.mandatory');
    } else if (currentStep === 4) {
      if (formData.financial.annualIncome === '' || Number(formData.financial.annualIncome) < 0) {
        nextErrors['financial.annualIncome'] = t('common.mandatory');
      }
      if (!formData.financial.employmentStatus) {
        nextErrors['financial.employmentStatus'] = t('common.mandatory');
      }
    } else if (currentStep === 6) {
      if (!formData.address.state) nextErrors['address.state'] = t('common.mandatory');
      if (formData.address.pinCode && !/^\d{6}$/.test(formData.address.pinCode)) {
        nextErrors['address.pinCode'] = '6 digits required';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await updateProfile(formData);
      toast.success(t('profile.draftSaved'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndContinue = async () => {
    if (!validateCurrentStep()) return;
    setSaving(true);
    try {
      await updateProfile(formData);
      if (currentStep < 7) {
        setCurrentStep((s) => s + 1);
      } else {
        toast.success(t('profile.profileUpdated'));
        navigate('/dashboard/recommended');
      }
    } finally {
      setSaving(false);
    }
  };

  const yesNoOptions = [
    { value: 'Yes', label: t('common.yes') },
    { value: 'No', label: t('common.no') },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Profile builder"
        title={t('profile.title')}
        description={t('profile.subtitle')}
        meta={
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-1 w-44 overflow-hidden bg-raised">
              <div
                className="h-full bg-accent transition-all duration-500"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
              {t('profile.completionLabel', {
                percent: completion.percentage,
                done: completion.completedSteps,
                total: completion.totalSteps,
              })}
            </p>
          </div>
        }
      />

      <div className="border border-line bg-surface">
        <div className="border-b border-line px-5 pb-2 pt-5 sm:px-8">
          <FormStepper
            currentStep={currentStep}
            totalSteps={7}
            onStepClick={(s) => setCurrentStep(s)}
          />
        </div>

        <div className="px-5 py-7 sm:px-8 sm:py-8">
          {/* Step 1: Personal */}
          {currentStep === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('profile.fields.fullName')}
                required
                value={formData.personal.fullName}
                error={errors['personal.fullName']}
                onChange={(e) => setField('personal', 'fullName', e.target.value)}
              />
              <Input
                label={t('profile.fields.dob')}
                type="date"
                required
                value={formData.personal.dob}
                error={errors['personal.dob']}
                onChange={(e) => setField('personal', 'dob', e.target.value)}
              />
              <Select
                label={t('profile.fields.gender')}
                required
                placeholder={t('profile.options.select')}
                value={formData.personal.gender}
                error={errors['personal.gender']}
                onChange={(e) => setField('personal', 'gender', e.target.value)}
                options={[
                  { value: 'Male', label: t('profile.options.male') },
                  { value: 'Female', label: t('profile.options.female') },
                  { value: 'Other', label: t('profile.options.other') },
                  { value: 'Prefer not to say', label: t('profile.options.preferNot') },
                ]}
              />
              <Select
                label={t('profile.fields.maritalStatus')}
                optionalLabel={t('common.optional')}
                placeholder={t('profile.options.select')}
                value={formData.personal.maritalStatus}
                onChange={(e) => setField('personal', 'maritalStatus', e.target.value)}
                options={[
                  { value: 'Single', label: t('profile.options.single') },
                  { value: 'Married', label: t('profile.options.married') },
                  { value: 'Widowed', label: t('profile.options.widowed') },
                  { value: 'Divorced', label: t('profile.options.divorced') },
                ]}
              />
              <Input
                label={t('profile.fields.nationality')}
                value={formData.personal.nationality}
                onChange={(e) => setField('personal', 'nationality', e.target.value)}
              />
            </div>
          )}

          {/* Step 2: Educational */}
          {currentStep === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t('profile.fields.highestQualification')}
                placeholder={t('profile.options.select')}
                value={formData.education.highestQualification}
                onChange={(e) => setField('education', 'highestQualification', e.target.value)}
                options={[
                  { value: 'Below Class 10', label: t('profile.options.below10') },
                  { value: 'Class 10', label: t('profile.options.class10') },
                  { value: 'Class 12', label: t('profile.options.class12') },
                  { value: 'Diploma', label: t('profile.options.diploma') },
                  { value: 'Undergraduate', label: t('profile.options.undergraduate') },
                  { value: 'Postgraduate', label: t('profile.options.postgraduate') },
                ]}
              />
              <Select
                label={t('profile.fields.isStudent')}
                placeholder={t('profile.options.select')}
                value={formData.education.isStudent}
                onChange={(e) => setField('education', 'isStudent', e.target.value)}
                options={yesNoOptions}
              />
              <Select
                label={t('profile.fields.currentEducationStatus')}
                optionalLabel={t('common.optional')}
                placeholder={t('profile.options.select')}
                value={formData.education.currentEducationStatus}
                onChange={(e) => setField('education', 'currentEducationStatus', e.target.value)}
                options={[
                  { value: 'Class 12', label: t('profile.options.class12') },
                  { value: 'Diploma', label: t('profile.options.diploma') },
                  { value: 'Undergraduate', label: t('profile.options.undergraduate') },
                  { value: 'Postgraduate', label: t('profile.options.postgraduate') },
                  { value: 'Completed', label: t('profile.options.completed') },
                ]}
              />
              <Input
                label={t('profile.fields.courseName')}
                optionalLabel={t('common.optional')}
                value={formData.education.courseName}
                onChange={(e) => setField('education', 'courseName', e.target.value)}
              />
              <Input
                label={t('profile.fields.institutionName')}
                optionalLabel={t('common.optional')}
                value={formData.education.institutionName}
                onChange={(e) => setField('education', 'institutionName', e.target.value)}
              />
              <Input
                label={t('profile.fields.academicYear')}
                optionalLabel={t('common.optional')}
                value={formData.education.academicYear}
                onChange={(e) => setField('education', 'academicYear', e.target.value)}
              />
            </div>
          )}

          {/* Step 3: Family */}
          {currentStep === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('profile.fields.familyMembers')}
                type="number"
                min="1"
                value={formData.family.familyMembers}
                onChange={(e) => setField('family', 'familyMembers', e.target.value)}
              />
              <Select
                label={t('profile.fields.familyStructure')}
                optionalLabel={t('common.optional')}
                placeholder={t('profile.options.select')}
                value={formData.family.familyStructure}
                onChange={(e) => setField('family', 'familyStructure', e.target.value)}
                options={[
                  { value: 'Nuclear', label: t('profile.options.nuclear') },
                  { value: 'Joint', label: t('profile.options.joint') },
                ]}
              />
              <Input
                label={t('profile.fields.dependents')}
                type="number"
                min="0"
                optionalLabel={t('common.optional')}
                value={formData.family.dependents}
                onChange={(e) => setField('family', 'dependents', e.target.value)}
              />
              <Input
                label={t('profile.fields.rationCardType')}
                optionalLabel={t('common.optional')}
                placeholder="e.g., BPL / Yellow / Orange / APL"
                value={formData.family.rationCardType}
                onChange={(e) => setField('family', 'rationCardType', e.target.value)}
              />
            </div>
          )}

          {/* Step 4: Financial */}
          {currentStep === 4 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('profile.fields.annualIncome')}
                type="number"
                min="0"
                required
                value={formData.financial.annualIncome}
                error={errors['financial.annualIncome']}
                onChange={(e) => setField('financial', 'annualIncome', e.target.value)}
              />
              <Select
                label={t('profile.fields.employmentStatus')}
                required
                placeholder={t('profile.options.select')}
                value={formData.financial.employmentStatus}
                error={errors['financial.employmentStatus']}
                onChange={(e) => setField('financial', 'employmentStatus', e.target.value)}
                options={[
                  { value: 'Student', label: t('profile.options.student') },
                  { value: 'Farmer', label: t('profile.options.farmer') },
                  { value: 'Employed', label: t('profile.options.employed') },
                  { value: 'Self-Employed', label: t('profile.options.selfEmployed') },
                  { value: 'Business Owner', label: t('profile.options.businessOwner') },
                  { value: 'Unemployed', label: t('profile.options.unemployed') },
                  { value: 'Retired', label: t('profile.options.retired') },
                ]}
              />
              <Select
                label={t('profile.fields.isFarmer')}
                placeholder={t('profile.options.select')}
                value={formData.financial.isFarmer}
                onChange={(e) => setField('financial', 'isFarmer', e.target.value)}
                options={yesNoOptions}
              />
              <Input
                label={t('profile.fields.incomeSource')}
                optionalLabel={t('common.optional')}
                value={formData.financial.incomeSource}
                onChange={(e) => setField('financial', 'incomeSource', e.target.value)}
              />
              <Input
                label={t('profile.fields.occupation')}
                optionalLabel={t('common.optional')}
                value={formData.financial.occupation}
                onChange={(e) => setField('financial', 'occupation', e.target.value)}
              />
            </div>
          )}

          {/* Step 5: Social Category */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label={t('profile.fields.category')}
                  placeholder={t('profile.options.select')}
                  value={formData.social.category}
                  onChange={(e) => setField('social', 'category', e.target.value)}
                  options={[
                    { value: 'General', label: t('profile.options.general') },
                    { value: 'OBC', label: t('profile.options.obc') },
                    { value: 'SC', label: t('profile.options.sc') },
                    { value: 'ST', label: t('profile.options.st') },
                    { value: 'EWS', label: t('profile.options.ews') },
                  ]}
                />
                <Select
                  label={t('profile.fields.hasCategoryCertificate')}
                  optionalLabel={t('common.optional')}
                  placeholder={t('profile.options.select')}
                  value={formData.social.hasCategoryCertificate}
                  onChange={(e) => setField('social', 'hasCategoryCertificate', e.target.value)}
                  options={yesNoOptions}
                />
                <Select
                  label={t('profile.fields.hasDisability')}
                  placeholder={t('profile.options.select')}
                  value={formData.social.hasDisability}
                  onChange={(e) => setField('social', 'hasDisability', e.target.value)}
                  options={yesNoOptions}
                />
                {formData.social.hasDisability === 'Yes' && (
                  <Input
                    label={t('profile.fields.disabilityPercentage')}
                    type="number"
                    min="40"
                    max="100"
                    value={formData.social.disabilityPercentage}
                    onChange={(e) => setField('social', 'disabilityPercentage', e.target.value)}
                  />
                )}
              </div>
              <label className="flex items-start gap-2.5 border border-line bg-raised/60 p-3.5 text-[11.5px] leading-relaxed text-muted">
                <input
                  type="checkbox"
                  checked={Boolean(formData.social.consentSensitive)}
                  onChange={(e) => setField('social', 'consentSensitive', e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 rounded-[2px] border-line text-brand focus:ring-brand/25"
                />
                <span>{t('profile.fields.consentSensitive')}</span>
              </label>
            </div>
          )}

          {/* Step 6: Address */}
          {currentStep === 6 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t('profile.fields.state')}
                required
                placeholder={t('profile.options.select')}
                value={formData.address.state}
                error={errors['address.state']}
                onChange={(e) => {
                  setField('address', 'state', e.target.value);
                  setField('address', 'district', '');
                  setField('address', 'city', '');
                }}
                options={ALL_STATES.map((s) => ({ value: s, label: s }))}
              />
              <Select
                label={t('profile.fields.district')}
                placeholder={t('profile.options.select')}
                value={formData.address.district}
                disabled={!formData.address.state}
                onChange={(e) => {
                  setField('address', 'district', e.target.value);
                  setField('address', 'city', '');
                }}
                options={districts.map((d) => ({ value: d, label: d }))}
              />
              <Select
                label={t('profile.fields.city')}
                optionalLabel={t('common.optional')}
                placeholder={t('profile.options.select')}
                value={formData.address.city}
                disabled={!formData.address.district}
                onChange={(e) => setField('address', 'city', e.target.value)}
                options={cities.map((c) => ({ value: c, label: c }))}
              />
              <Input
                label={t('profile.fields.pinCode')}
                maxLength={6}
                optionalLabel={t('common.optional')}
                error={errors['address.pinCode']}
                value={formData.address.pinCode}
                onChange={(e) => setField('address', 'pinCode', e.target.value)}
              />
              <Select
                label={t('profile.fields.areaType')}
                placeholder={t('profile.options.select')}
                value={formData.address.areaType}
                onChange={(e) => setField('address', 'areaType', e.target.value)}
                options={[
                  { value: 'Rural', label: t('profile.options.rural') },
                  { value: 'Urban', label: t('profile.options.urban') },
                ]}
              />
              <Input
                label={t('profile.fields.residentialAddress')}
                optionalLabel={t('common.optional')}
                value={formData.address.residentialAddress}
                onChange={(e) => setField('address', 'residentialAddress', e.target.value)}
              />
            </div>
          )}

          {/* Step 7: Additional */}
          {currentStep === 7 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t('profile.fields.hasBankAccount')}
                placeholder={t('profile.options.select')}
                value={formData.additional.hasBankAccount}
                onChange={(e) => setField('additional', 'hasBankAccount', e.target.value)}
                options={yesNoOptions}
              />
              <Select
                label={t('profile.fields.hasAadhaar')}
                optionalLabel={t('common.optional')}
                placeholder={t('profile.options.select')}
                value={formData.additional.hasAadhaar}
                onChange={(e) => setField('additional', 'hasAadhaar', e.target.value)}
                options={yesNoOptions}
              />
              <Select
                label={t('profile.fields.hasIncomeCertificate')}
                optionalLabel={t('common.optional')}
                placeholder={t('profile.options.select')}
                value={formData.additional.hasIncomeCertificate}
                onChange={(e) => setField('additional', 'hasIncomeCertificate', e.target.value)}
                options={yesNoOptions}
              />
              <div className="sm:col-span-2">
                <label className="gov-label">
                  <span>{t('profile.fields.notes')}</span>
                  <span className="ml-1.5 normal-case tracking-normal text-faint">
                    ({t('common.optional')})
                  </span>
                </label>
                <textarea
                  rows={3}
                  className="gov-input"
                  value={formData.additional.notes}
                  onChange={(e) => setField('additional', 'notes', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-raised/60 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              disabled={currentStep === 1}
              onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('common.previous')}
            </Button>
            <Button variant="ghost" onClick={handleSaveDraft} loading={saving}>
              <Save className="h-3.5 w-3.5" />
              {t('profile.saveDraft')}
            </Button>
          </div>

          <Button variant="primary" onClick={handleSaveAndContinue} loading={saving}>
            {currentStep === 7 ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t('profile.finishProfile')}
              </>
            ) : (
              <>
                <span>{t('profile.saveContinue')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
