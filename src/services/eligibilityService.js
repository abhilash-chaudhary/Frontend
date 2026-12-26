import { calculateAge } from '../utils/formatters';

/**
 * Computes profile completion percentage and state ('incomplete' | 'partial' | 'complete').
 * Mandatory core sections: personal, financial, social, address, education.
 */
export function computeProfileCompletion(profile) {
  if (!profile) {
    return { percentage: 0, status: 'incomplete', completedSteps: 0, totalSteps: 7, missingCoreFields: [] };
  }

  const checks = [
    { key: 'fullName', val: profile.personal?.fullName, step: 1, labelKey: 'profile.fields.fullName' },
    { key: 'dob', val: profile.personal?.dob, step: 1, labelKey: 'profile.fields.dob' },
    { key: 'gender', val: profile.personal?.gender, step: 1, labelKey: 'profile.fields.gender' },
    { key: 'highestQualification', val: profile.education?.highestQualification, step: 2, labelKey: 'profile.fields.highestQualification' },
    { key: 'isStudent', val: profile.education?.isStudent, step: 2, labelKey: 'profile.fields.isStudent' },
    { key: 'familyMembers', val: profile.family?.familyMembers, step: 3, labelKey: 'profile.fields.familyMembers' },
    { key: 'annualIncome', val: profile.financial?.annualIncome, step: 4, labelKey: 'profile.fields.annualIncome' },
    { key: 'employmentStatus', val: profile.financial?.employmentStatus, step: 4, labelKey: 'profile.fields.employmentStatus' },
    { key: 'isFarmer', val: profile.financial?.isFarmer, step: 4, labelKey: 'profile.fields.isFarmer' },
    { key: 'category', val: profile.social?.category, step: 5, labelKey: 'profile.fields.category' },
    { key: 'hasDisability', val: profile.social?.hasDisability, step: 5, labelKey: 'profile.fields.hasDisability' },
    { key: 'state', val: profile.address?.state, step: 6, labelKey: 'profile.fields.state' },
    { key: 'district', val: profile.address?.district, step: 6, labelKey: 'profile.fields.district' },
    { key: 'areaType', val: profile.address?.areaType, step: 6, labelKey: 'profile.fields.areaType' },
    { key: 'hasBankAccount', val: profile.additional?.hasBankAccount, step: 7, labelKey: 'profile.fields.hasBankAccount' },
  ];

  const filled = checks.filter((c) => c.val !== undefined && c.val !== null && String(c.val).trim() !== '');
  const missingCoreFields = checks.filter((c) => c.val === undefined || c.val === null || String(c.val).trim() === '');
  const percentage = Math.round((filled.length / checks.length) * 100);

  const stepCompletion = [1, 2, 3, 4, 5, 6, 7].filter((stepNum) => {
    const stepItems = checks.filter((c) => c.step === stepNum);
    return stepItems.every((c) => c.val !== undefined && c.val !== null && String(c.val).trim() !== '');
  }).length;

  let status = 'incomplete';
  if (percentage >= 85) {
    status = 'complete';
  } else if (percentage >= 25) {
    status = 'partial';
  }

  return {
    percentage,
    status,
    completedSteps: stepCompletion,
    totalSteps: 7,
    missingCoreFields,
  };
}

/**
 * Evaluates explicit scheme eligibility rules against a user profile.
 * Never invents arbitrary percentages; each condition is explicitly verified.
 */
export function evaluateSchemeEligibility(scheme, profile) {
  const completion = computeProfileCompletion(profile);
  const rules = scheme?.eligibilityRules || {};

  // If user has no profile or incomplete profile (<25%)
  if (!profile || completion.status === 'incomplete') {
    return {
      status: 'more_info_required',
      isPreliminary: true,
      satisfiedConditions: [],
      unsatisfiedConditions: [],
      missingFields: ['profile'],
      explanationKey: 'eligibility.completeProfileFirst',
      explanationParams: {},
    };
  }

  const satisfiedConditions = [];
  const unsatisfiedConditions = [];
  const missingFields = [];

  const age = calculateAge(profile.personal?.dob);
  const gender = profile.personal?.gender;
  const income = profile.financial?.annualIncome !== '' && profile.financial?.annualIncome !== undefined
    ? Number(profile.financial.annualIncome)
    : null;
  const category = profile.social?.category;
  const state = profile.address?.state;
  const areaType = profile.address?.areaType;
  const isStudent = profile.education?.isStudent;
  const eduStatus = profile.education?.currentEducationStatus;
  const highestQual = profile.education?.highestQualification;
  const isFarmer = profile.financial?.isFarmer;
  const employmentStatus = profile.financial?.employmentStatus;
  const hasDisability = profile.social?.hasDisability;

  // 1. State / Geography Rule
  if (rules.states && !rules.states.includes('All')) {
    if (!state) {
      missingFields.push('address.state');
    } else if (rules.states.includes(state)) {
      satisfiedConditions.push({ key: 'eligibility.cond.stateMatch', params: { state } });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.stateMismatch',
        params: { required: rules.states.join(', '), actual: state },
      });
    }
  }

  // 2. Area Type Rule (Rural/Urban)
  if (rules.areaTypes && !rules.areaTypes.includes('All')) {
    if (!areaType) {
      missingFields.push('address.areaType');
    } else if (rules.areaTypes.includes(areaType)) {
      satisfiedConditions.push({ key: 'eligibility.cond.areaMatch', params: { areaType } });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.areaMismatch',
        params: { required: rules.areaTypes.join(', '), actual: areaType },
      });
    }
  }

  // 3. Age Rule
  if (rules.minAge !== null && rules.minAge !== undefined || (rules.maxAge !== null && rules.maxAge !== undefined)) {
    if (age === null) {
      missingFields.push('personal.dob');
    } else {
      const minOk = rules.minAge === null || rules.minAge === undefined || age >= rules.minAge;
      const maxOk = rules.maxAge === null || rules.maxAge === undefined || age <= rules.maxAge;
      if (minOk && maxOk) {
        satisfiedConditions.push({ key: 'eligibility.cond.ageMatch', params: { age } });
      } else {
        unsatisfiedConditions.push({
          key: 'eligibility.cond.ageMismatch',
          params: {
            min: rules.minAge ?? 0,
            max: rules.maxAge ?? '∞',
            actual: age,
          },
        });
      }
    }
  }

  // 4. Gender Rule
  if (rules.genders && !rules.genders.includes('All')) {
    if (!gender) {
      missingFields.push('personal.gender');
    } else if (rules.genders.includes(gender)) {
      satisfiedConditions.push({ key: 'eligibility.cond.genderMatch', params: { gender } });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.genderMismatch',
        params: { required: rules.genders.join(', '), actual: gender },
      });
    }
  }

  // 5. Annual Family Income Rule
  if (rules.maxAnnualIncome !== null && rules.maxAnnualIncome !== undefined) {
    if (income === null || Number.isNaN(income)) {
      missingFields.push('financial.annualIncome');
    } else if (income <= rules.maxAnnualIncome) {
      satisfiedConditions.push({
        key: 'eligibility.cond.incomeMatch',
        params: { limit: rules.maxAnnualIncome.toLocaleString('en-IN') },
      });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.incomeMismatch',
        params: {
          limit: rules.maxAnnualIncome.toLocaleString('en-IN'),
          actual: income.toLocaleString('en-IN'),
        },
      });
    }
  }

  // 6. Social Category Rule
  if (rules.categories && !rules.categories.includes('All')) {
    if (!category) {
      missingFields.push('social.category');
    } else if (rules.categories.includes(category)) {
      satisfiedConditions.push({ key: 'eligibility.cond.categoryMatch', params: { category } });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.categoryMismatch',
        params: { required: rules.categories.join(', '), actual: category },
      });
    }
  }

  // 7. Student Status & Education Level Rule
  if (rules.requireStudent) {
    if (!isStudent) {
      missingFields.push('education.isStudent');
    } else if (isStudent === 'Yes') {
      satisfiedConditions.push({ key: 'eligibility.cond.studentMatch', params: {} });
    } else {
      unsatisfiedConditions.push({ key: 'eligibility.cond.studentMismatch', params: {} });
    }
  }

  if (rules.educationLevels && !rules.educationLevels.includes('All')) {
    const userEdu = eduStatus || highestQual;
    if (!userEdu) {
      missingFields.push('education.currentEducationStatus');
    } else if (rules.educationLevels.includes(userEdu)) {
      satisfiedConditions.push({ key: 'eligibility.cond.educationMatch', params: { level: userEdu } });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.educationMismatch',
        params: { required: rules.educationLevels.join(', '), actual: userEdu },
      });
    }
  }

  // 8. Farmer Rule
  if (rules.requireFarmer) {
    if (!isFarmer) {
      missingFields.push('financial.isFarmer');
    } else if (isFarmer === 'Yes') {
      satisfiedConditions.push({ key: 'eligibility.cond.farmerMatch', params: {} });
    } else {
      unsatisfiedConditions.push({ key: 'eligibility.cond.farmerMismatch', params: {} });
    }
  }

  // 9. Disability Rule
  if (rules.requireDisability) {
    if (!hasDisability) {
      missingFields.push('social.hasDisability');
    } else if (hasDisability === 'Yes') {
      satisfiedConditions.push({ key: 'eligibility.cond.disabilityMatch', params: {} });
    } else {
      unsatisfiedConditions.push({ key: 'eligibility.cond.disabilityMismatch', params: {} });
    }
  }

  // 10. Employment Status Rule
  if (rules.employmentStatuses && !rules.employmentStatuses.includes('All')) {
    if (!employmentStatus) {
      missingFields.push('financial.employmentStatus');
    } else if (rules.employmentStatuses.includes(employmentStatus)) {
      satisfiedConditions.push({ key: 'eligibility.cond.employmentMatch', params: { status: employmentStatus } });
    } else {
      unsatisfiedConditions.push({
        key: 'eligibility.cond.employmentMismatch',
        params: { required: rules.employmentStatuses.join(', '), actual: employmentStatus },
      });
    }
  }

  // Determine final status
  let status = 'eligible';
  let explanationKey = 'eligibility.statusEligibleDesc';

  if (unsatisfiedConditions.length > 0) {
    status = 'not_eligible';
    explanationKey = 'eligibility.statusNotEligibleDesc';
  } else if (missingFields.length > 0) {
    status = 'more_info_required';
    explanationKey = 'eligibility.statusMoreInfoDesc';
  } else if (completion.status === 'partial') {
    status = 'possibly_eligible';
    explanationKey = 'eligibility.statusPossiblyEligibleDesc';
  }

  return {
    status,
    isPreliminary: completion.status !== 'complete',
    satisfiedConditions,
    unsatisfiedConditions,
    missingFields,
    explanationKey,
    explanationParams: {
      count: satisfiedConditions.length,
    },
  };
}

export function evaluateAllSchemes(schemes, profile) {
  return schemes.map((scheme) => ({
    scheme,
    evaluation: evaluateSchemeEligibility(scheme, profile),
  }));
}
