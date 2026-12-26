import { INITIAL_SCHEMES } from '../data/mockSchemes';
import { simulateLatency } from './api';

const SCHEMES_KEY = 'jansetu_schemes_v1';
const SAVED_KEY_PREFIX = 'jansetu_saved_';
const COMPARE_KEY_PREFIX = 'jansetu_compare_';
const RECENT_KEY_PREFIX = 'jansetu_recent_';

function loadSchemes() {
  try {
    const raw = localStorage.getItem(SCHEMES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(SCHEMES_KEY, JSON.stringify(INITIAL_SCHEMES));
  return INITIAL_SCHEMES;
}

function saveSchemes(list) {
  localStorage.setItem(SCHEMES_KEY, JSON.stringify(list));
}

export function getLocalizedSchemeContent(scheme, lang = 'en') {
  if (!scheme) return null;
  if (lang === 'en') {
    return {
      title: scheme.title,
      department: scheme.department,
      shortDescription: scheme.shortDescription,
      benefitsSummary: scheme.benefitsSummary,
      isTranslated: true,
    };
  }
  const translated = scheme.translations?.[lang];
  if (translated) {
    return {
      title: translated.title || scheme.title,
      department: translated.department || scheme.department,
      shortDescription: translated.shortDescription || scheme.shortDescription,
      benefitsSummary: translated.benefitsSummary || scheme.benefitsSummary,
      isTranslated: true,
    };
  }
  return {
    title: scheme.title,
    department: scheme.department,
    shortDescription: scheme.shortDescription,
    benefitsSummary: scheme.benefitsSummary,
    isTranslated: false,
  };
}

export const schemeService = {
  async getAllSchemes() {
    await simulateLatency(120);
    return loadSchemes();
  },

  async getSchemeById(id) {
    await simulateLatency(100);
    return loadSchemes().find((s) => s.id === id) || null;
  },

  async createScheme(schemePayload) {
    await simulateLatency(200);
    const list = loadSchemes();
    const id =
      schemePayload.id ||
      schemePayload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Math.floor(100 + Math.random() * 899);
    const created = {
      ...schemePayload,
      id,
      translations: schemePayload.translations || {},
      faqs: schemePayload.faqs || [],
    };
    const next = [created, ...list];
    saveSchemes(next);
    return created;
  },

  async updateScheme(id, updates) {
    await simulateLatency(200);
    const list = loadSchemes();
    const next = list.map((s) => (s.id === id ? { ...s, ...updates } : s));
    saveSchemes(next);
    return next.find((s) => s.id === id);
  },

  async deleteScheme(id) {
    await simulateLatency(150);
    const next = loadSchemes().filter((s) => s.id !== id);
    saveSchemes(next);
    return true;
  },

  getSavedSchemeIds(userId = 'guest') {
    try {
      return JSON.parse(localStorage.getItem(`${SAVED_KEY_PREFIX}${userId}`) || '[]');
    } catch {
      return [];
    }
  },

  toggleSaveScheme(userId = 'guest', schemeId) {
    const current = this.getSavedSchemeIds(userId);
    const exists = current.some((item) => item.id === schemeId);
    const next = exists
      ? current.filter((item) => item.id !== schemeId)
      : [{ id: schemeId, savedAt: new Date().toISOString() }, ...current];
    localStorage.setItem(`${SAVED_KEY_PREFIX}${userId}`, JSON.stringify(next));
    return next;
  },

  getCompareIds(userId = 'guest') {
    try {
      return JSON.parse(localStorage.getItem(`${COMPARE_KEY_PREFIX}${userId}`) || '[]');
    } catch {
      return [];
    }
  },

  toggleCompareScheme(userId = 'guest', schemeId) {
    const current = this.getCompareIds(userId);
    if (current.includes(schemeId)) {
      const next = current.filter((id) => id !== schemeId);
      localStorage.setItem(`${COMPARE_KEY_PREFIX}${userId}`, JSON.stringify(next));
      return { ids: next, added: false, limitReached: false };
    }
    if (current.length >= 3) {
      return { ids: current, added: false, limitReached: true };
    }
    const next = [...current, schemeId];
    localStorage.setItem(`${COMPARE_KEY_PREFIX}${userId}`, JSON.stringify(next));
    return { ids: next, added: true, limitReached: false };
  },

  removeCompareScheme(userId = 'guest', schemeId) {
    const next = this.getCompareIds(userId).filter((id) => id !== schemeId);
    localStorage.setItem(`${COMPARE_KEY_PREFIX}${userId}`, JSON.stringify(next));
    return next;
  },

  getRecentlyViewedIds(userId = 'guest') {
    try {
      return JSON.parse(localStorage.getItem(`${RECENT_KEY_PREFIX}${userId}`) || '[]');
    } catch {
      return [];
    }
  },

  recordRecentlyViewed(userId = 'guest', schemeId) {
    const current = this.getRecentlyViewedIds(userId).filter((id) => id !== schemeId);
    const next = [schemeId, ...current].slice(0, 6);
    localStorage.setItem(`${RECENT_KEY_PREFIX}${userId}`, JSON.stringify(next));
    return next;
  },
};
