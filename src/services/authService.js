import {
  apiClient,
  SESSION_KEY,
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
} from './api';

const PREFS_KEY_PREFIX = 'jansetu_citizen_prefs_';

function saveSession(session, rememberMe = true) {
  const raw = JSON.stringify(session);
  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, raw);
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, raw);
    localStorage.removeItem(SESSION_KEY);
  }
}

function readRawSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getPrefs(userId) {
  if (!userId) return { state: '', interests: '' };
  try {
    const raw = localStorage.getItem(`${PREFS_KEY_PREFIX}${userId}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { state: '', interests: '' };
}

function savePrefs(userId, prefs) {
  if (!userId) return prefs;
  const next = {
    state: prefs?.state ?? '',
    interests: prefs?.interests ?? '',
  };
  localStorage.setItem(`${PREFS_KEY_PREFIX}${userId}`, JSON.stringify(next));
  return next;
}

function ensureSupabaseConfigured() {
  if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes('<your-supabase-anon-key>')) {
    throw new Error(
      'Supabase anon key is missing. Replace <your-supabase-anon-key> in your .env file with your real project anon/public key from Supabase Dashboard → Project Settings → API, then restart the dev server.'
    );
  }
}

async function supabaseRequest(path, { method = 'POST', body, accessToken } = {}) {
  ensureSupabaseConfigured();
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data?.error_description ||
      data?.msg ||
      data?.message ||
      data?.error ||
      `Authentication failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

function mapUser(supabaseUser, profile = null) {
  const id = profile?.id || supabaseUser?.id || '';
  const prefs = getPrefs(id);

  // Merge expanded backend profile fields (ProfileResponse.java)
  const merged = {
    ...(profile || {}),
    id,
    userId: id,
    name:
      profile?.name ||
      supabaseUser?.user_metadata?.full_name ||
      supabaseUser?.email?.split('@')[0] ||
      'Citizen',
    email: profile?.email || supabaseUser?.email || '',
    role: 'citizen',
    state: profile?.state || prefs.state || '',
    interests: prefs.interests || '',
    profileCompleted: Boolean(profile?.profileCompleted),
    profileCompletionPercentage:
      typeof profile?.profileCompletionPercentage === 'number'
        ? profile.profileCompletionPercentage
        : 0,
  };

  return merged;
}

/**
 * Strip empty strings / null / undefined so backend `PUT /api/profile`
 * performs clean partial updates without rejecting blank optional inputs.
 */
function cleanProfilePayload(raw) {
  const payload = {};
  const numericFields = new Set([
    'annualFamilyIncome',
    'personalAnnualIncome',
    'householdSize',
    'earningMembers',
    'dependants',
    'childrenCount',
    'elderlyMembers',
    'disabilityPercentage',
    'landAreaInAcres',
  ]);

  Object.entries(raw || {}).forEach(([key, value]) => {
    if (
      key === 'id' ||
      key === 'userId' ||
      key === 'role' ||
      key === 'interests' ||
      key === 'profileCompleted' ||
      key === 'profileCompletionPercentage' ||
      key === 'createdAt' ||
      key === 'updatedAt'
    ) {
      return;
    }

    if (value === undefined || value === null || value === '') return;

    if (numericFields.has(key)) {
      const num = Number(value);
      if (!Number.isNaN(num)) {
        payload[key] = num;
      }
      return;
    }

    if (typeof value === 'boolean') {
      payload[key] = value;
      return;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) payload[key] = trimmed;
    }
  });

  return payload;
}

export const authService = {
  getCurrentSession() {
    const session = readRawSession();
    if (!session?.access_token) return null;
    const prefs = getPrefs(session.user?.id);
    const user = session.user
      ? {
          ...session.user,
          state: session.user.state || prefs.state || '',
          interests: prefs.interests || '',
        }
      : null;
    return { ...session, user };
  },

  async fetchBackendProfile() {
    const { data } = await apiClient.get('/api/profile');
    const session = readRawSession();
    if (session) {
      const updatedUser = mapUser(session.supabaseUser || session.user, data);
      const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
      storage.setItem(SESSION_KEY, JSON.stringify({ ...session, user: updatedUser }));
      return updatedUser;
    }
    return mapUser(null, data);
  },

  async login({ email, password, rememberMe = true }) {
    const data = await supabaseRequest('/auth/v1/token?grant_type=password', {
      body: {
        email: email.trim().toLowerCase(),
        password,
      },
    });

    const initialUser = mapUser(data.user);
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      supabaseUser: data.user,
      user: initialUser,
      loginAt: new Date().toISOString(),
    };
    saveSession(session, rememberMe);

    // Sync profile row with Spring Boot backend (GET /api/profile auto-creates it)
    try {
      const { data: profile } = await apiClient.get('/api/profile');
      const syncedUser = mapUser(data.user, profile);
      saveSession({ ...session, user: syncedUser }, rememberMe);
      return syncedUser;
    } catch {
      return initialUser;
    }
  },

  async signup({ name, email, password }) {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;
    const signupPath = redirectTo
      ? `/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`
      : '/auth/v1/signup';

    const data = await supabaseRequest(signupPath, {
      body: {
        email: cleanEmail,
        password,
        data: {
          full_name: cleanName,
        },
      },
    });

    if (data.access_token) {
      const initialUser = mapUser(
        data.user || { email: cleanEmail, user_metadata: { full_name: cleanName } }
      );
      const session = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        supabaseUser: data.user,
        user: initialUser,
        loginAt: new Date().toISOString(),
      };
      saveSession(session, true);

      try {
        const { data: profile } = await apiClient.get('/api/profile');
        const syncedUser = mapUser(data.user, profile);
        saveSession({ ...session, user: syncedUser }, true);
        return { user: syncedUser, requiresEmailConfirmation: false };
      } catch {
        return { user: initialUser, requiresEmailConfirmation: false };
      }
    }

    return {
      user: null,
      requiresEmailConfirmation: true,
    };
  },

  async updateProfile(updates) {
    const session = readRawSession();
    const userId = session?.user?.id;

    // Save local RAG interest hint alongside backend state
    const existingPrefs = getPrefs(userId);
    const savedPrefs = savePrefs(userId, {
      state: updates?.state ?? existingPrefs.state,
      interests: updates?.interests ?? existingPrefs.interests,
    });

    const payload = cleanProfilePayload(updates);

    let backendProfile = null;
    if (Object.keys(payload).length > 0 && session?.access_token) {
      const { data } = await apiClient.put('/api/profile', payload);
      backendProfile = data;
    }

    const updatedUser = backendProfile
      ? mapUser(session?.supabaseUser || session?.user, backendProfile)
      : {
          ...(session?.user || {}),
          ...payload,
          state: savedPrefs.state,
          interests: savedPrefs.interests,
        };

    if (session) {
      const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
      storage.setItem(SESSION_KEY, JSON.stringify({ ...session, user: updatedUser }));
    }

    return updatedUser;
  },

  async requestPasswordReset(email) {
    return supabaseRequest('/auth/v1/recover', {
      body: { email: email.trim().toLowerCase() },
    });
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  },

  getPrefs,
  savePrefs,
};
