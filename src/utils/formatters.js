const LOCALE_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  gu: 'gu-IN',
};

export function getIntlLocale(lang = 'en') {
  return LOCALE_MAP[lang] || 'en-IN';
}

export function formatCurrencyINR(amount, lang = 'en') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
  return new Intl.NumberFormat(getIntlLocale(lang), {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatNumberLocale(num, lang = 'en') {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return '0';
  return new Intl.NumberFormat(getIntlLocale(lang)).format(Number(num));
}

export function formatDateLocale(dateStr, lang = 'en', options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(getIntlLocale(lang), options).format(date);
}

export function calculateAge(dobStr) {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

export function evaluatePasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { score, labelKey: 'auth.strengthWeak', color: 'bg-red-500', textColor: 'text-red-600' };
  if (score <= 3) return { score, labelKey: 'auth.strengthFair', color: 'bg-amber-500', textColor: 'text-amber-600' };
  if (score === 4) return { score, labelKey: 'auth.strengthGood', color: 'bg-royal-600', textColor: 'text-royal-600' };
  return { score, labelKey: 'auth.strengthStrong', color: 'bg-emerald-600', textColor: 'text-emerald-600' };
}
