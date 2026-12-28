import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentSession()?.user || null);
  const [loading, setLoading] = useState(false);

  // Refresh profile from Spring Boot backend when session exists
  useEffect(() => {
    const session = authService.getCurrentSession();
    if (!session?.access_token) return;
    authService
      .fetchBackendProfile()
      .then((fresh) => {
        if (fresh) setUser(fresh);
      })
      .catch(() => {
        // Keep cached session user if backend is cold-starting or temporarily offline
      });
  }, []);

  const profileCompletion = useMemo(() => {
    if (!user) return { percentage: 0, status: 'incomplete', missingFields: [] };
    const checks = [
      { key: 'name', ok: Boolean(user.name?.trim()) },
      { key: 'email', ok: Boolean(user.email?.trim()) },
      { key: 'state', ok: Boolean(user.state?.trim()) },
      { key: 'interests', ok: Boolean(user.interests?.trim()) },
    ];
    const done = checks.filter((c) => c.ok).length;
    const percentage = Math.round((done / checks.length) * 100);
    const missingFields = checks.filter((c) => !c.ok).map((c) => c.key);
    return {
      percentage,
      status: percentage === 100 ? 'complete' : percentage >= 50 ? 'partial' : 'incomplete',
      missingFields,
    };
  }, [user]);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const loggedInUser = await authService.login(credentials);
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (payload) => {
    setLoading(true);
    try {
      const result = await authService.signup(payload);
      if (result.user) {
        setUser(result.user);
      }
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    setLoading(true);
    try {
      const updatedUser = await authService.updateProfile(updates);
      setUser(updatedUser);
      return updatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: false, // Citizen profiles only
      loading,
      profileCompletion,
      login,
      signup,
      logout,
      updateProfile,
    }),
    [user, loading, profileCompletion, login, signup, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
