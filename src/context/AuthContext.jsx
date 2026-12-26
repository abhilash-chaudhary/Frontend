import { createContext, useContext, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { computeProfileCompletion } from '../services/eligibilityService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentSession()?.user || null);
  const [loading, setLoading] = useState(false);

  const profileCompletion = useMemo(
    () => computeProfileCompletion(user?.profile),
    [user?.profile]
  );

  const login = async (credentials) => {
    setLoading(true);
    try {
      const loggedInUser = await authService.login(credentials);
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (payload) => {
    setLoading(true);
    try {
      const created = await authService.signup(payload);
      setUser(created);
      return created;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateProfile = async (updatedProfile) => {
    if (!user) return null;
    const saved = await profileService.saveProfile(user.userId, updatedProfile);
    const updatedUser = {
      ...user,
      name: saved.personal?.fullName || user.name,
      profile: saved,
    };
    setUser(updatedUser);
    // Sync active session storage user snapshot
    const sessionRaw = sessionStorage.getItem('jansetu_session') || localStorage.getItem('jansetu_session');
    if (sessionRaw) {
      const storage = sessionStorage.getItem('jansetu_session') ? sessionStorage : localStorage;
      const session = JSON.parse(sessionRaw);
      storage.setItem('jansetu_session', JSON.stringify({ ...session, user: updatedUser }));
    }
    return saved;
  };

  const updateAccount = async (updates) => {
    if (!user) return null;
    const updatedUser = await authService.updateAccountSettings(user.userId, updates);
    setUser(updatedUser);
    return updatedUser;
  };

  const deleteAccount = async () => {
    if (!user) return;
    await authService.deleteAccount(user.userId);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        loading,
        profileCompletion,
        login,
        signup,
        logout,
        updateProfile,
        updateAccount,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
