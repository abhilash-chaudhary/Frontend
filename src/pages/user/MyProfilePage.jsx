import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_STATES } from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';

const TABS = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'contact', label: 'Contact & Address' },
  { id: 'background', label: 'Social & Family' },
  { id: 'edu', label: 'Education & Work' },
  { id: 'more', label: 'Circumstances' },
  { id: 'docs', label: 'Documents' },
];

const BOOL_OPTIONS = [
  { value: '', label: 'Select' },
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

function boolToSelect(val) {
  if (val === true) return 'true';
  if (val === false) return 'false';
  return '';
}

function selectToBool(val) {
  if (val === 'true') return true;
  if (val === 'false') return false;
  return null;
}

function buildFormState(user) {
  return {
    // Section 1: Basic
    name: user?.name || '',
    email: user?.email || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || '',
    maritalStatus: user?.maritalStatus || '',
    nationality: user?.nationality || '',
    preferredLanguage: user?.preferredLanguage || '',

    // Section 2: Contact & Address
    mobileNumber: user?.mobileNumber || '',
    alternateMobileNumber: user?.alternateMobileNumber || '',
    preferredContactMethod: user?.preferredContactMethod || '',
    state: user?.state || '',
    district: user?.district || '',
    city: user?.city || '',
    village: user?.village || '',
    tehsil: user?.tehsil || '',
    block: user?.block || '',
    pinCode: user?.pinCode || '',
    areaType: user?.areaType || '',
    address: user?.address || '',

    // Section 3: Social, Economic & Family
    socialCategory: user?.socialCategory || '',
    categorySubgroup: user?.categorySubgroup || '',
    minorityCommunity: boolToSelect(user?.minorityCommunity),
    annualFamilyIncome: user?.annualFamilyIncome ?? '',
    personalAnnualIncome: user?.personalAnnualIncome ?? '',
    bplCardHolder: boolToSelect(user?.bplCardHolder),
    rationCardType: user?.rationCardType || '',
    householdSize: user?.householdSize ?? '',
    earningMembers: user?.earningMembers ?? '',
    dependants: user?.dependants ?? '',
    childrenCount: user?.childrenCount ?? '',
    elderlyMembers: user?.elderlyMembers ?? '',
    familyType: user?.familyType || '',

    // Section 4: Education & Employment
    highestQualification: user?.highestQualification || '',
    educationStatus: user?.educationStatus || '',
    courseOrStream: user?.courseOrStream || '',
    institutionType: user?.institutionType || '',
    employmentStatus: user?.employmentStatus || '',
    occupation: user?.occupation || '',
    employmentSector: user?.employmentSector || '',
    selfEmployed: boolToSelect(user?.selfEmployed),
    skills: user?.skills || '',

    // Section 5: Additional Circumstances + Conditional
    hasDisability: boolToSelect(user?.hasDisability),
    disabilityType: user?.disabilityType || '',
    disabilityPercentage: user?.disabilityPercentage ?? '',
    hasUdidCard: boolToSelect(user?.hasUdidCard),
    widowOrWidower: boolToSelect(user?.widowOrWidower),
    singleParent: boolToSelect(user?.singleParent),
    orphan: boolToSelect(user?.orphan),
    homeless: boolToSelect(user?.homeless),

    farmer: boolToSelect(user?.farmer),
    landOwnership: user?.landOwnership || '',
    landAreaInAcres: user?.landAreaInAcres ?? '',
    cropsGrown: user?.cropsGrown || '',
    irrigationType: user?.irrigationType || '',

    housingType: user?.housingType || '',
    hasElectricity: boolToSelect(user?.hasElectricity),
    hasToilet: boolToSelect(user?.hasToilet),
    hasDrinkingWater: boolToSelect(user?.hasDrinkingWater),
    exServiceman: boolToSelect(user?.exServiceman),
    pensionBeneficiary: boolToSelect(user?.pensionBeneficiary),
    registeredUnorganisedWorker: boolToSelect(user?.registeredUnorganisedWorker),

    // Documents
    incomeCertificateAvailable: boolToSelect(user?.incomeCertificateAvailable),
    casteCertificateAvailable: boolToSelect(user?.casteCertificateAvailable),
    domicileCertificateAvailable: boolToSelect(user?.domicileCertificateAvailable),
    disabilityCertificateAvailable: boolToSelect(user?.disabilityCertificateAvailable),
    rationCardAvailable: boolToSelect(user?.rationCardAvailable),

    // Local matching hint
    interests: user?.interests || '',
  };
}

const BOOL_FIELD_KEYS = [
  'minorityCommunity',
  'bplCardHolder',
  'selfEmployed',
  'hasDisability',
  'hasUdidCard',
  'widowOrWidower',
  'singleParent',
  'orphan',
  'homeless',
  'farmer',
  'hasElectricity',
  'hasToilet',
  'hasDrinkingWater',
  'exServiceman',
  'pensionBeneficiary',
  'registeredUnorganisedWorker',
  'incomeCertificateAvailable',
  'casteCertificateAvailable',
  'domicileCertificateAvailable',
  'disabilityCertificateAvailable',
  'rationCardAvailable',
];

export function MyProfilePage() {
  const { t } = useTranslation();
  const { user, profileCompletion, updateProfile, refreshProfile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('basic');
  const [form, setForm] = useState(() => buildFormState(user));

  useEffect(() => {
    refreshProfile?.().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setForm(buildFormState(user));
  }, [user]);

  const setField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Full name is required.');
      return;
    }

    const payload = { ...form };
    BOOL_FIELD_KEYS.forEach((key) => {
      payload[key] = selectToBool(form[key]);
    });

    try {
      const updated = await updateProfile(payload);
      toast.success(
        `Profile saved — ${updated?.profileCompletionPercentage ?? profileCompletion.percentage}% complete.`
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Could not update profile.');
    }
  };

  const isDisabled = form.hasDisability === 'true';
  const isFarmer = form.farmer === 'true';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Citizen Profile"
        title={t('profile.viewTitle')}
        description="Complete your profile sections below to improve scheme matching through the backend and RAG engine."
      />

      {/* Backend-driven Profile Completion Progress Bar */}
      <div className="border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {profileCompletion.completed && (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            )}
            <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-ink">
              Profile Completion
            </span>
          </div>
          <span className="font-mono text-[12px] font-semibold text-brand-ink">
            {profileCompletion.percentage}%
            {profileCompletion.completed ? ' · Complete' : ''}
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-[2px] bg-raised">
          <div
            className={`h-full transition-all duration-500 ${
              profileCompletion.completed ? 'bg-emerald-600' : 'bg-brand'
            }`}
            style={{ width: `${profileCompletion.percentage}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto border-b border-line">
        <div className="flex min-w-max gap-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px border-b-2 px-4 py-2.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.08em] transition-colors ${
                  active
                    ? 'border-brand text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 border border-line bg-surface p-6 sm:p-8"
      >
        {activeTab === 'basic' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full Name" required value={form.name} onChange={setField('name')} />
            <Input label="Email" type="email" required value={form.email} onChange={setField('email')} />
            <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={setField('dateOfBirth')} />
            <Select
              label="Gender"
              value={form.gender}
              onChange={setField('gender')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' },
              ]}
            />
            <Select
              label="Marital Status"
              value={form.maritalStatus}
              onChange={setField('maritalStatus')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Single', label: 'Single' },
                { value: 'Married', label: 'Married' },
                { value: 'Widowed', label: 'Widowed' },
                { value: 'Divorced', label: 'Divorced' },
              ]}
            />
            <Input label="Nationality" placeholder="Indian" value={form.nationality} onChange={setField('nationality')} />
            <Select
              label="Preferred Language"
              value={form.preferredLanguage}
              onChange={setField('preferredLanguage')}
              options={[
                { value: '', label: 'Select' },
                { value: 'en', label: 'English' },
                { value: 'hi', label: 'Hindi' },
                { value: 'mr', label: 'Marathi' },
                { value: 'gu', label: 'Gujarati' },
              ]}
            />
            <Input
              label="Interests (for matching)"
              placeholder="e.g. scholarship, farmer, women"
              value={form.interests}
              onChange={setField('interests')}
            />
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Mobile Number" maxLength={15} value={form.mobileNumber} onChange={setField('mobileNumber')} />
            <Input
              label="Alternate Mobile Number"
              maxLength={15}
              value={form.alternateMobileNumber}
              onChange={setField('alternateMobileNumber')}
            />
            <Select
              label="Preferred Contact Method"
              value={form.preferredContactMethod}
              onChange={setField('preferredContactMethod')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Email', label: 'Email' },
                { value: 'Mobile', label: 'Mobile' },
                { value: 'SMS', label: 'SMS' },
                { value: 'WhatsApp', label: 'WhatsApp' },
              ]}
            />
            <Select
              label="State"
              value={form.state}
              onChange={setField('state')}
              options={[
                { value: '', label: 'Select state' },
                ...SUPPORTED_STATES.map((s) => ({ value: s, label: s })),
              ]}
            />
            <Input label="District" value={form.district} onChange={setField('district')} />
            <Input label="City" value={form.city} onChange={setField('city')} />
            <Input label="Village" value={form.village} onChange={setField('village')} />
            <Input label="Tehsil" value={form.tehsil} onChange={setField('tehsil')} />
            <Input label="Block" value={form.block} onChange={setField('block')} />
            <Input label="PIN Code" maxLength={10} value={form.pinCode} onChange={setField('pinCode')} />
            <Select
              label="Area Type"
              value={form.areaType}
              onChange={setField('areaType')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Rural', label: 'Rural' },
                { value: 'Urban', label: 'Urban' },
              ]}
            />
            <Input label="Full Address" value={form.address} onChange={setField('address')} />
          </div>
        )}

        {activeTab === 'background' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Social Category"
              value={form.socialCategory}
              onChange={setField('socialCategory')}
              options={[
                { value: '', label: 'Select' },
                { value: 'General', label: 'General' },
                { value: 'OBC', label: 'OBC' },
                { value: 'SC', label: 'SC' },
                { value: 'ST', label: 'ST' },
                { value: 'EWS', label: 'EWS' },
              ]}
            />
            <Input label="Category Subgroup" value={form.categorySubgroup} onChange={setField('categorySubgroup')} />
            <Select label="Minority Community" value={form.minorityCommunity} onChange={setField('minorityCommunity')} options={BOOL_OPTIONS} />
            <Input label="Annual Family Income (₹)" type="number" min="0" value={form.annualFamilyIncome} onChange={setField('annualFamilyIncome')} />
            <Input label="Personal Annual Income (₹)" type="number" min="0" value={form.personalAnnualIncome} onChange={setField('personalAnnualIncome')} />
            <Select label="BPL Card Holder" value={form.bplCardHolder} onChange={setField('bplCardHolder')} options={BOOL_OPTIONS} />
            <Select
              label="Ration Card Type"
              value={form.rationCardType}
              onChange={setField('rationCardType')}
              options={[
                { value: '', label: 'Select' },
                { value: 'APL', label: 'APL' },
                { value: 'BPL', label: 'BPL' },
                { value: 'AAY', label: 'AAY' },
                { value: 'PHH', label: 'PHH' },
                { value: 'None', label: 'None' },
              ]}
            />
            <Select
              label="Family Type"
              value={form.familyType}
              onChange={setField('familyType')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Nuclear', label: 'Nuclear' },
                { value: 'Joint', label: 'Joint' },
              ]}
            />
            <Input label="Household Size" type="number" min="1" value={form.householdSize} onChange={setField('householdSize')} />
            <Input label="Earning Members" type="number" min="0" value={form.earningMembers} onChange={setField('earningMembers')} />
            <Input label="Dependants" type="number" min="0" value={form.dependants} onChange={setField('dependants')} />
            <Input label="Children Count" type="number" min="0" value={form.childrenCount} onChange={setField('childrenCount')} />
            <Input label="Elderly Members" type="number" min="0" value={form.elderlyMembers} onChange={setField('elderlyMembers')} />
          </div>
        )}

        {activeTab === 'edu' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Highest Qualification"
              value={form.highestQualification}
              onChange={setField('highestQualification')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Below Class 10', label: 'Below Class 10' },
                { value: 'Class 10', label: 'Class 10' },
                { value: 'Class 12', label: 'Class 12' },
                { value: 'Diploma', label: 'Diploma' },
                { value: 'Undergraduate', label: 'Undergraduate' },
                { value: 'Postgraduate', label: 'Postgraduate' },
              ]}
            />
            <Select
              label="Education Status"
              value={form.educationStatus}
              onChange={setField('educationStatus')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Currently Studying', label: 'Currently Studying' },
                { value: 'Completed', label: 'Completed' },
                { value: 'Discontinued', label: 'Discontinued' },
              ]}
            />
            <Input label="Course or Stream" value={form.courseOrStream} onChange={setField('courseOrStream')} />
            <Select
              label="Institution Type"
              value={form.institutionType}
              onChange={setField('institutionType')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Government', label: 'Government' },
                { value: 'Private', label: 'Private' },
                { value: 'Aided', label: 'Aided' },
              ]}
            />
            <Select
              label="Employment Status"
              value={form.employmentStatus}
              onChange={setField('employmentStatus')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Employed', label: 'Employed' },
                { value: 'Self-Employed', label: 'Self-Employed' },
                { value: 'Unemployed', label: 'Unemployed' },
                { value: 'Student', label: 'Student' },
                { value: 'Retired', label: 'Retired' },
              ]}
            />
            <Input label="Occupation" value={form.occupation} onChange={setField('occupation')} />
            <Select
              label="Employment Sector"
              value={form.employmentSector}
              onChange={setField('employmentSector')}
              options={[
                { value: '', label: 'Select' },
                { value: 'Government', label: 'Government' },
                { value: 'Private', label: 'Private' },
                { value: 'Agriculture', label: 'Agriculture' },
                { value: 'Unorganised', label: 'Unorganised' },
                { value: 'None', label: 'None' },
              ]}
            />
            <Select label="Self Employed" value={form.selfEmployed} onChange={setField('selfEmployed')} options={BOOL_OPTIONS} />
            <div className="sm:col-span-2">
              <Input label="Skills" maxLength={500} placeholder="e.g. tailoring, driving, computer" value={form.skills} onChange={setField('skills')} />
            </div>
          </div>
        )}

        {activeTab === 'more' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Has Disability" value={form.hasDisability} onChange={setField('hasDisability')} options={BOOL_OPTIONS} />
              <Select label="Farmer" value={form.farmer} onChange={setField('farmer')} options={BOOL_OPTIONS} />
              <Select
                label="Housing Type"
                value={form.housingType}
                onChange={setField('housingType')}
                options={[
                  { value: '', label: 'Select' },
                  { value: 'Owned Pucca', label: 'Owned Pucca' },
                  { value: 'Owned Kutcha', label: 'Owned Kutcha' },
                  { value: 'Rented', label: 'Rented' },
                  { value: 'No House', label: 'No House' },
                ]}
              />
              <Select label="Has Electricity" value={form.hasElectricity} onChange={setField('hasElectricity')} options={BOOL_OPTIONS} />
              <Select label="Has Toilet" value={form.hasToilet} onChange={setField('hasToilet')} options={BOOL_OPTIONS} />
              <Select label="Has Drinking Water" value={form.hasDrinkingWater} onChange={setField('hasDrinkingWater')} options={BOOL_OPTIONS} />
              <Select label="Ex-Serviceman" value={form.exServiceman} onChange={setField('exServiceman')} options={BOOL_OPTIONS} />
              <Select label="Pension Beneficiary" value={form.pensionBeneficiary} onChange={setField('pensionBeneficiary')} options={BOOL_OPTIONS} />
              <Select label="Widow / Widower" value={form.widowOrWidower} onChange={setField('widowOrWidower')} options={BOOL_OPTIONS} />
              <Select label="Single Parent" value={form.singleParent} onChange={setField('singleParent')} options={BOOL_OPTIONS} />
              <Select label="Orphan" value={form.orphan} onChange={setField('orphan')} options={BOOL_OPTIONS} />
              <Select label="Homeless" value={form.homeless} onChange={setField('homeless')} options={BOOL_OPTIONS} />
              <Select label="Registered Unorganised Worker" value={form.registeredUnorganisedWorker} onChange={setField('registeredUnorganisedWorker')} options={BOOL_OPTIONS} />
            </div>

            {isDisabled && (
              <div className="border-t border-line pt-5">
                <p className="mb-3 font-mono text-[9px] font-medium uppercase tracking-micro text-accent">
                  Disability Details (required for 100% completion)
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input label="Disability Type" value={form.disabilityType} onChange={setField('disabilityType')} />
                  <Input label="Disability Percentage (%)" type="number" min="0" max="100" value={form.disabilityPercentage} onChange={setField('disabilityPercentage')} />
                  <Select label="Has UDID Card" value={form.hasUdidCard} onChange={setField('hasUdidCard')} options={BOOL_OPTIONS} />
                </div>
              </div>
            )}

            {isFarmer && (
              <div className="border-t border-line pt-5">
                <p className="mb-3 font-mono text-[9px] font-medium uppercase tracking-micro text-accent">
                  Agriculture Details (required for 100% completion)
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Land Ownership"
                    value={form.landOwnership}
                    onChange={setField('landOwnership')}
                    options={[
                      { value: '', label: 'Select' },
                      { value: 'Owned', label: 'Owned' },
                      { value: 'Leased', label: 'Leased' },
                      { value: 'Sharecropper', label: 'Sharecropper' },
                      { value: 'Landless', label: 'Landless' },
                    ]}
                  />
                  <Input label="Land Area (Acres)" type="number" min="0" step="0.01" value={form.landAreaInAcres} onChange={setField('landAreaInAcres')} />
                  <Input label="Crops Grown" placeholder="e.g. wheat, soybean, paddy" value={form.cropsGrown} onChange={setField('cropsGrown')} />
                  <Select
                    label="Irrigation Type"
                    value={form.irrigationType}
                    onChange={setField('irrigationType')}
                    options={[
                      { value: '', label: 'Select' },
                      { value: 'Rainfed', label: 'Rainfed' },
                      { value: 'Canal', label: 'Canal' },
                      { value: 'Tube Well', label: 'Tube Well' },
                      { value: 'Drip', label: 'Drip' },
                    ]}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Income Certificate Available" value={form.incomeCertificateAvailable} onChange={setField('incomeCertificateAvailable')} options={BOOL_OPTIONS} />
            <Select label="Caste Certificate Available" value={form.casteCertificateAvailable} onChange={setField('casteCertificateAvailable')} options={BOOL_OPTIONS} />
            <Select label="Domicile Certificate Available" value={form.domicileCertificateAvailable} onChange={setField('domicileCertificateAvailable')} options={BOOL_OPTIONS} />
            <Select label="Disability Certificate Available" value={form.disabilityCertificateAvailable} onChange={setField('disabilityCertificateAvailable')} options={BOOL_OPTIONS} />
            <Select label="Ration Card Available" value={form.rationCardAvailable} onChange={setField('rationCardAvailable')} options={BOOL_OPTIONS} />
          </div>
        )}

        <div className="flex justify-end border-t border-line pt-5">
          <Button type="submit" variant="primary" loading={loading}>
            <Save className="h-3.5 w-3.5" />
            <span>Save Profile</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
