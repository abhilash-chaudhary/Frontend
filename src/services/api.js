import axios from 'axios';

// Exact 10 states supported by Minor-Project-Backend (SupportedStates.java)
// Case-sensitive. Omit `state` in requests to search across all states.
export const SUPPORTED_STATES = [
  'Madhya Pradesh',
  'Gujarat',
  'Maharashtra',
  'Uttar Pradesh',
  'Rajasthan',
  'Chhattisgarh',
  'Delhi',
  'Haryana',
  'Jharkhand',
  'Uttarakhand',
];

// Exact language codes supported by Minor-Project-Backend (SupportedLanguages.java)
export const BACKEND_LANGUAGES = ['auto', 'en', 'hi', 'mr', 'gu'];

export function toBackendLanguage(lang) {
  const code = String(lang || 'auto').toLowerCase();
  return BACKEND_LANGUAGES.includes(code) ? code : 'auto';
}

export function normalizeBaseUrl(rawUrl) {
  const fallback = 'https://gov-assist-backend.onrender.com';
  const base = (rawUrl || fallback).trim().replace(/\/+$/, '');
  // Strip legacy /api/v1 suffix if present in an older .env file
  return base.replace(/\/api\/v1$/i, '');
}

export const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
export const SUPABASE_URL = (
  import.meta.env.VITE_SUPABASE_URL || 'https://nqmnwgrthhxxfakzfhwi.supabase.co'
).replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const SESSION_KEY = 'jansetu_supabase_session';

export function getStoredAccessToken() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.access_token || parsed?.token || null;
  } catch {
    return null;
  }
}

async function refreshSupabaseSession() {
  const storage = localStorage.getItem(SESSION_KEY)
    ? localStorage
    : sessionStorage.getItem(SESSION_KEY)
      ? sessionStorage
      : null;
  if (!storage || !SUPABASE_ANON_KEY) return null;

  try {
    const session = JSON.parse(storage.getItem(SESSION_KEY) || '{}');
    if (!session?.refresh_token) return null;

    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.access_token) return null;

    const updated = {
      ...session,
      access_token: data.access_token,
      refresh_token: data.refresh_token || session.refresh_token,
      supabaseUser: data.user || session.supabaseUser,
    };
    storage.setItem(SESSION_KEY, JSON.stringify(updated));
    return data.access_token;
  } catch {
    return null;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // Backend waits up to 150s for RAG cold-starts; client timeout >= 160s
  timeout: 160000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const status = error?.response?.status;
    const backendError = error?.response?.data?.error;

    // Only refresh on expired/invalid JWT 401s (never on UNAUTHORIZED_RESOURCE_ACCESS)
    if (
      status === 401 &&
      backendError !== 'UNAUTHORIZED_RESOURCE_ACCESS' &&
      original &&
      !original._retried
    ) {
      original._retried = true;
      const freshToken = await refreshSupabaseSession();
      if (freshToken) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${freshToken}`;
        return apiClient(original);
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Create a stable slug ID for a RAG source object (since backend citation `id`
 * is only meaningful within a single response).
 */
export function buildSchemeKey(source) {
  const name = (source?.scheme_name || source?.schemeName || source?.title || 'scheme')
    .trim()
    .toLowerCase();
  const state = (source?.state || 'all').trim().toLowerCase();
  return encodeURIComponent(`${name}::${state}`);
}

/**
 * Normalize a backend/RAG Source or SavedScheme object into a consistent UI shape.
 */
export function normalizeSourceToScheme(source, index = 0) {
  const schemeName = (
    source?.scheme_name ||
    source?.schemeName ||
    source?.title ||
    `Scheme ${index + 1}`
  ).trim();
  const state = source?.state || null;
  const numericOrSchemeId =
    source?.id !== undefined && source?.id !== null && source?.id !== ''
      ? source.id
      : null;
  const key = buildSchemeKey({ scheme_name: schemeName, state });
  const summaryText = source?.summary || source?.snippet || '';

  return {
    id: numericOrSchemeId !== null && !source?.savedId ? String(numericOrSchemeId) : key,
    schemeId: typeof numericOrSchemeId === 'number' ? numericOrSchemeId : (typeof numericOrSchemeId === 'string' && /^\d+$/.test(numericOrSchemeId) ? numericOrSchemeId : null),
    backendId: source?.savedId || (typeof source?.id === 'string' && !/^\d+$/.test(source.id) ? source.id : null),
    citationId: typeof source?.id === 'number' ? source.id : null,
    scheme_name: schemeName,
    title: source?.title || schemeName,
    state,
    govt_type: source?.govt_type || (state ? 'State' : 'Central'),
    governmentType: source?.govt_type || (state ? 'State' : 'Central'),
    category: source?.category || null,
    employment: source?.employment || null,
    benefit: source?.benefit || null,
    summary: summaryText,
    snippet: source?.snippet || summaryText,
    shortDescription: summaryText,
    url: source?.url || '',
    page: source?.page ?? null,
    verified_on: source?.verified_on || null,
    savedOn: source?.savedOn || null,
    // Detail page fields (GET /v1/schemes/{id})
    sections: source?.sections || null,
    full_text: source?.full_text || null,
    // Recommendation fields (POST /v1/recommend)
    why: source?.why || null,
    match: source?.match || null,
    eligibility: source?.eligibility || null,
  };
}
