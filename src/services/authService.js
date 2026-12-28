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
    state: prefs?.state || '',
    interests: prefs?.interests || '',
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
  return {
    id,
    userId: id,
    name:
      profile?.name ||
      supabaseUser?.user_metadata?.full_name ||
      supabaseUser?.email?.split('@')[0] ||
      'Citizen',
    email: profile?.email || supabaseUser?.email || '',
    role: 'citizen',
    state: prefs.state || '',
    interests: prefs.interests || '',
  };
}

export const authService = {
  getCurrentSession() {
    const session = readRawSession();
    if (!session?.access_token) return null;
    const user = session.user ? { ...session.user, ...getPrefs(session.user.id) } : null;
    return { ...session, user };
  },

  async fetchBackendProfile() {
    const { data } = await apiClient.get('/api/profile');
    const session = readRawSession();
    if (session) {
      const updatedUser = mapUser(session.supabaseUser || session.user, data);
      const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
      storage.setItem(
        SESSION_KEY,
        JSON.stringify({ ...session, user: updatedUser })
      );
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

    // Exact Supabase Auth signup fields used by backend: email, password, user_metadata.full_name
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

    // If email confirmation is disabled, Supabase returns access_token immediately
    if (data.access_token) {
      const initialUser = mapUser(data.user || { email: cleanEmail, user_metadata: { full_name: cleanName } });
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

  async updateProfile({ name, email, state, interests }) {
    const session = readRawSession();
    const userId = session?.user?.id;

    // Update local match preferences (used for RAG recommendation queries)
    const savedPrefs = savePrefs(userId, { state, interests });

    // Update exact backend profile fields (PUT /api/profile -> { name?, email? })
    const payload = {};
    if (typeof name === 'string' && name.trim()) payload.name = name.trim();
    if (typeof email === 'string' && email.trim()) payload.email = email.trim().toLowerCase();

    let backendProfile = null;
    if (Object.keys(payload).length > 0 && session?.access_token) {
      const { data } = await apiClient.put('/api/profile', payload);
      backendProfile = data;
    }

    const updatedUser = {
      ...(session?.user || {}),
      name: backendProfile?.name || payload.name || session?.user?.name || '',
      email: backendProfile?.email || payload.email || session?.user?.email || '',
      state: savedPrefs.state,
      interests: savedPrefs.interests,
    };

    if (session) {
      const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
      storage.setItem(
        SESSION_KEY,
        JSON.stringify({ ...session, user: updatedUser })
      );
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
