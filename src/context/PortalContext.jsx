import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';
import { schemeService } from '../services/schemeService';

const PortalContext = createContext(null);

export function PortalProvider({ children }) {
  const { isAuthenticated } = useAuth();

  // All schemes come strictly from Backend + RAG — never hardcoded!
  const [schemes, setSchemes] = useState([]);
  const [schemesLoading, setSchemesLoading] = useState(false);
  const [schemesError, setSchemesError] = useState('');
  const [savedSchemes, setSavedSchemes] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);

  const loadSavedSchemes = useCallback(async () => {
    if (!isAuthenticated) {
      setSavedSchemes([]);
      return;
    }
    setSavedLoading(true);
    try {
      const list = await schemeService.getSavedSchemes();
      setSavedSchemes(list);
    } catch {
      // Keep existing saved state silently if backend is offline
    } finally {
      setSavedLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadSavedSchemes();
  }, [loadSavedSchemes]);

  const cacheSchemes = useCallback((items) => {
    if (!Array.isArray(items) || items.length === 0) return;
    setSchemes((prev) => {
      const map = new Map(prev.map((s) => [s.id, s]));
      items.forEach((s) => {
        if (s?.id) map.set(s.id, s);
      });
      return Array.from(map.values());
    });
  }, []);

  const searchSchemes = useCallback(
    async ({ query, state, top_k = 12 }) => {
      setSchemesLoading(true);
      setSchemesError('');
      try {
        const results = await schemeService.searchSchemes({ query, state, top_k });
        cacheSchemes(results);
        return results;
      } catch (err) {
        const status = err?.response?.status;
        let msg = err?.response?.data?.message || err?.message || 'Unable to fetch schemes.';
        if (err?.code === 'ECONNABORTED') {
          msg = 'The backend took too long to respond (Render free-tier cold start). Please retry in a moment.';
        } else if (err?.code === 'ERR_NETWORK') {
          msg = 'Network / CORS error reaching the backend. If the backend is waking up on Render, wait a few seconds and retry.';
        } else if (status === 401) {
          msg = 'Please sign in to search schemes from the backend.';
        } else if (status === 502 || status === 503) {
          msg = 'Scheme service is warming up or temporarily unavailable. Please try again.';
        }
        setSchemesError(msg);
        throw new Error(msg);
      } finally {
        setSchemesLoading(false);
      }
    },
    [cacheSchemes]
  );

  const findSchemeById = useCallback(
    (id) => schemes.find((s) => s.id === id) || savedSchemes.find((s) => s.id === id) || null,
    [schemes, savedSchemes]
  );

  const savedIds = useMemo(() => savedSchemes.map((s) => s.id), [savedSchemes]);

  const toggleSave = useCallback(
    async (schemeOrId) => {
      const scheme = typeof schemeOrId === 'string' ? findSchemeById(schemeOrId) : schemeOrId;
      if (!scheme) return;

      if (!isAuthenticated) {
        toast.info('Please log in to save schemes to your profile.');
        return;
      }

      const existing = savedSchemes.find((s) => s.id === scheme.id);
      if (existing && existing.backendId) {
        try {
          await schemeService.removeSavedScheme(existing.backendId);
          setSavedSchemes((prev) => prev.filter((s) => s.id !== scheme.id));
          toast.success('Scheme removed from saved list.');
        } catch (err) {
          toast.error(err?.response?.data?.message || 'Could not remove saved scheme.');
        }
      } else {
        try {
          const saved = await schemeService.saveScheme(scheme);
          setSavedSchemes((prev) => [saved, ...prev.filter((s) => s.id !== saved.id)]);
          toast.success('Scheme saved to your profile.');
        } catch (err) {
          toast.error(err?.response?.data?.message || 'Could not save scheme.');
        }
      }
    },
    [findSchemeById, isAuthenticated, savedSchemes]
  );

  const value = useMemo(
    () => ({
      schemes,
      schemesLoading,
      schemesError,
      searchSchemes,
      cacheSchemes,
      findSchemeById,
      savedSchemes,
      savedItems: savedSchemes.map((s) => ({ id: s.id, savedAt: s.savedOn, scheme: s })),
      savedIds,
      savedLoading,
      loadSavedSchemes,
      toggleSave,
      // Kept as safe no-ops for any secondary legacy view
      compareIds: [],
      toggleCompare: () => {},
      removeCompare: () => {},
      recentlyViewedIds: [],
      recordView: () => {},
      notifications: [],
      unreadCount: 0,
      applications: [],
    }),
    [
      schemes,
      schemesLoading,
      schemesError,
      searchSchemes,
      cacheSchemes,
      findSchemeById,
      savedSchemes,
      savedIds,
      savedLoading,
      loadSavedSchemes,
      toggleSave,
    ]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
