import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentSession()?.user || null);
  const [loading, setLoading] = useState(false);

  // Refresh expanded profile & completion percentage from Spring Boot backend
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

  // Use exact backend-computed profileCompletionPercentage & profileCompleted
  const profileCompletion = useMemo(() => {
    if (!user) {
      return { percentage: 0, completed: false, status: 'incomplete' };
    }
    const percentage =
      typeof user.profileCompletionPercentage === 'number'
        ? Math.min(100, Math.max(0, user.profileCompletionPercentage))
        : 0;
    const completed = Boolean(user.profileCompleted) || percentage === 100;
    return {
      percentage,
      completed,
      status: completed ? 'complete' : percentage >= 40 ? 'partial' : 'incomplete',
    };
  }, [user]);

  const refreshProfile = useCallback(async () => {
    const fresh = await authService.fetchBackendProfile();
    if (fresh) setUser(fresh);
    return fresh;
  }, []);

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
      refreshProfile,
      login,
      signup,
      logout,
      updateProfile,
    }),
    [user, loading, profileCompletion, refreshProfile, login, signup, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
