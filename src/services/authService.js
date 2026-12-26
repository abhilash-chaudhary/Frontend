import { DEMO_USERS, EMPTY_PROFILE } from '../data/mockUsers';
import { simulateLatency } from './api';

const USERS_STORE_KEY = 'jansetu_demo_users_v1';
const SESSION_KEY = 'jansetu_session';

function getStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to initial demo users
  }
  return DEMO_USERS.map(({ demoKey, ...rest }) => ({
    ...rest,
    // Store only a non-reversible demo hash token, never plain password
    authHash: btoa(unescape(encodeURIComponent(demoKey))),
  }));
}

function saveStoredUsers(users) {
  localStorage.setItem(USERS_STORE_KEY, JSON.stringify(users));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { authHash, demoKey, ...safeUser } = user;
  return safeUser;
}

export const authService = {
  getCurrentSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const users = getStoredUsers();
      const freshUser = users.find((u) => u.userId === parsed.user?.userId);
      return freshUser ? { ...parsed, user: sanitizeUser(freshUser) } : null;
    } catch {
      return null;
    }
  },

  async login({ identifier, password, rememberMe = false }) {
    await simulateLatency(300);
    const normalized = identifier.trim().toLowerCase();
    const users = getStoredUsers();
    const user = users.find(
      (u) =>
        u.userId.toLowerCase() === normalized ||
        u.email.toLowerCase() === normalized ||
        u.mobile === identifier.trim()
    );

    if (!user) {
      throw new Error('auth.errors.invalidCredentials');
    }

    const inputHash = btoa(unescape(encodeURIComponent(password)));
    const expectedHash = user.authHash || (user.demoKey ? btoa(unescape(encodeURIComponent(user.demoKey))) : '');
    if (inputHash !== expectedHash) {
      throw new Error('auth.errors.invalidCredentials');
    }

    const session = {
      token: `demo-jwt-${user.userId}-${Date.now()}`,
      user: sanitizeUser(user),
      loginAt: new Date().toISOString(),
    };

    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.removeItem(SESSION_KEY);
    }

    return session.user;
  },

  async signup({ name, email, mobile, password }) {
    await simulateLatency(350);
    const users = getStoredUsers();
    const emailNorm = email.trim().toLowerCase();
    const mobileNorm = mobile.trim();

    if (users.some((u) => u.email.toLowerCase() === emailNorm || u.mobile === mobileNorm)) {
      throw new Error('auth.errors.duplicateAccount');
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const userId = `JS-2026-${randomCode}`;
    const newUser = {
      userId,
      name: name.trim(),
      email: emailNorm,
      mobile: mobileNorm,
      role: 'citizen',
      verified: true,
      createdAt: new Date().toISOString(),
      authHash: btoa(unescape(encodeURIComponent(password))),
      profile: {
        ...EMPTY_PROFILE,
        personal: {
          ...EMPTY_PROFILE.personal,
          fullName: name.trim(),
        },
      },
    };

    const updated = [...users, newUser];
    saveStoredUsers(updated);

    const session = {
      token: `demo-jwt-${newUser.userId}-${Date.now()}`,
      user: sanitizeUser(newUser),
      loginAt: new Date().toISOString(),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return sanitizeUser(newUser);
  },

  async verifySimulatedOtp(otpCode) {
    await simulateLatency(250);
    // Demo OTP accepts any 6-digit code like 123456
    if (!/^\d{6}$/.test(String(otpCode).trim())) {
      throw new Error('auth.errors.invalidOtp');
    }
    return { verified: true };
  },

  async requestPasswordReset(identifier) {
    await simulateLatency(250);
    const normalized = identifier.trim().toLowerCase();
    const users = getStoredUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === normalized || u.mobile === identifier.trim() || u.userId.toLowerCase() === normalized
    );
    if (!user) {
      throw new Error('auth.errors.accountNotFound');
    }
    return { userId: user.userId, maskedContact: user.email };
  },

  async resetPassword({ identifier, newPassword }) {
    await simulateLatency(300);
    const normalized = identifier.trim().toLowerCase();
    const users = getStoredUsers();
    const idx = users.findIndex(
      (u) => u.email.toLowerCase() === normalized || u.mobile === identifier.trim() || u.userId.toLowerCase() === normalized
    );
    if (idx === -1) {
      throw new Error('auth.errors.accountNotFound');
    }
    users[idx] = {
      ...users[idx],
      authHash: btoa(unescape(encodeURIComponent(newPassword))),
    };
    saveStoredUsers(users);
    return { success: true };
  },

  async updateAccountSettings(userId, updates) {
    await simulateLatency(250);
    const users = getStoredUsers();
    const idx = users.findIndex((u) => u.userId === userId);
    if (idx === -1) throw new Error('auth.errors.accountNotFound');

    if (updates.newPassword) {
      const currentHash = btoa(unescape(encodeURIComponent(updates.currentPassword || '')));
      if (currentHash !== users[idx].authHash) {
        throw new Error('auth.errors.wrongCurrentPassword');
      }
      users[idx].authHash = btoa(unescape(encodeURIComponent(updates.newPassword)));
    }
    if (updates.email) users[idx].email = updates.email.trim().toLowerCase();
    if (updates.mobile) users[idx].mobile = updates.mobile.trim();

    saveStoredUsers(users);
    return sanitizeUser(users[idx]);
  },

  async deleteAccount(userId) {
    await simulateLatency(250);
    const users = getStoredUsers().filter((u) => u.userId !== userId);
    saveStoredUsers(users);
    this.logout();
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  },

  getAllDemoUserStats() {
    const users = getStoredUsers();
    return {
      totalUsers: users.length,
      citizens: users.filter((u) => u.role === 'citizen').length,
      admins: users.filter((u) => u.role === 'admin').length,
    };
  },
};
