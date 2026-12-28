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
  const key = buildSchemeKey({ scheme_name: schemeName, state });

  return {
    id: key,
    backendId: source?.savedId || (typeof source?.id === 'string' ? source.id : null),
    citationId: typeof source?.id === 'number' ? source.id : null,
    scheme_name: schemeName,
    title: source?.title || schemeName,
    state,
    governmentType: state ? 'State' : 'Central',
    url: source?.url || '',
    page: source?.page ?? null,
    verified_on: source?.verified_on || null,
    savedOn: source?.savedOn || null,
    snippet: source?.snippet || '',
    shortDescription: source?.snippet || '',
  };
}
