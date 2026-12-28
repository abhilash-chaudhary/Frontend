import { apiClient, buildSchemeKey, normalizeSourceToScheme, SUPPORTED_STATES } from './api';

const DISCOVERY_QUERIES = [
  'Ladli Behna Yojana Madhya Pradesh',
  'scholarship scheme for students Madhya Pradesh Gujarat',
  'farmer income support kisan yojana',
  'women welfare pension health insurance scheme',
  'Ayushman Bharat health cover scheme',
];

function dedupeSchemes(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = item.id || buildSchemeKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const schemeService = {
  /**
   * Search schemes live from the Spring Boot backend (`POST /api/search`),
   * which proxies the RAG service (`/v1/search`).
   * Never uses hardcoded frontend scheme lists.
   */
  async searchSchemes({ query, state, scheme_name, top_k = 12 } = {}) {
    const cleanQuery = (query || '').trim();
    if (cleanQuery.length < 2) {
      throw new Error('Please enter at least 2 characters to search.');
    }

    const body = {
      query: cleanQuery,
      top_k: Math.min(20, Math.max(1, top_k)),
    };

    // Only send `state` if it is one of the 10 exact backend-supported states
    if (state && SUPPORTED_STATES.includes(state)) {
      body.state = state;
    }

    if (scheme_name && scheme_name.trim()) {
      body.scheme_name = scheme_name.trim();
    }

    try {
      const { data } = await apiClient.post('/api/search', body);
      const list = Array.isArray(data) ? data : Array.isArray(data?.sources) ? data.sources : [];
      return dedupeSchemes(list.map((src, idx) => normalizeSourceToScheme(src, idx)));
    } catch (err) {
      const status = err?.response?.status;
      const errCode = err?.response?.data?.error;
      // Known mismatch between Minor-Project-Backend (expects { sources: [...] })
      // and Minor-Project-RAG /v1/search (returns bare array [...]).
      // Fall back to /api/chat, which returns matching RAG sources cleanly.
      if (status === 502 || errCode === 'RAG_SERVICE_ERROR') {
        const chatBody = {
          question: `Tell me about government schemes for ${cleanQuery}`.slice(0, 1000),
          language: 'en',
        };
        if (body.state) chatBody.state = body.state;
        if (body.scheme_name) chatBody.scheme_name = body.scheme_name;

        const { data: chatData } = await apiClient.post('/api/chat', chatBody);
        const sources = Array.isArray(chatData?.sources) ? chatData.sources : [];
        return dedupeSchemes(sources.map((src, idx) => normalizeSourceToScheme(src, idx)));
      }
      throw err;
    }
  },

  /**
   * Fetch a random selection of schemes from backend + RAG for the citizen dashboard.
   */
  async getRandomSchemes({ state, limit = 6 } = {}) {
    const query = DISCOVERY_QUERIES[Math.floor(Math.random() * DISCOVERY_QUERIES.length)];
    const results = await this.searchSchemes({ query, state, top_k: Math.max(limit, 8) });
    return shuffle(results).slice(0, limit);
  },

  /**
   * Fetch recommended schemes by comparing expanded citizen profile data
   * against backend + RAG scheme data.
   */
  async getRecommendedSchemes({ user, limit = 12 } = {}) {
    const parts = [];

    if (user?.interests?.trim()) {
      parts.push(user.interests.trim());
    }
    if (user?.farmer === true) {
      parts.push('farmer agriculture kisan scheme');
      if (user?.cropsGrown?.trim()) parts.push(user.cropsGrown.trim());
    }
    if (user?.hasDisability === true) {
      parts.push('disability divyang pension assistance scheme');
    }
    if (user?.widowOrWidower === true) {
      parts.push('widow pension assistance scheme');
    }
    if (user?.singleParent === true) {
      parts.push('single parent women family welfare scheme');
    }
    if (user?.gender && /^female$/i.test(user.gender)) {
      parts.push('women mahila welfare scheme');
    }
    if (user?.educationStatus && /studying|enrolled|pursuing/i.test(user.educationStatus)) {
      parts.push('student scholarship education scheme');
    }
    if (user?.occupation?.trim()) {
      parts.push(user.occupation.trim());
    }
    if (user?.employmentStatus && /unemployed/i.test(user.employmentStatus)) {
      parts.push('unemployment allowance employment skill scheme');
    }
    if (user?.socialCategory && ['SC', 'ST', 'OBC', 'EWS'].includes(user.socialCategory.toUpperCase())) {
      parts.push(`${user.socialCategory} welfare scholarship scheme`);
    }
    if (user?.bplCardHolder === true) {
      parts.push('BPL low income welfare housing health scheme');
    }
    if (user?.state && SUPPORTED_STATES.includes(user.state)) {
      parts.push(`government schemes in ${user.state}`);
    }
    if (parts.length === 0) {
      parts.push('government welfare scholarship farmer women health schemes');
    }

    const query = parts.join(' ').slice(0, 950);
    return this.searchSchemes({
      query,
      state: user?.state && SUPPORTED_STATES.includes(user.state) ? user.state : undefined,
      top_k: Math.min(20, limit),
    });
  },

  /**
   * Saved schemes API (`GET /api/saved-schemes`, `POST /api/saved-schemes`, `DELETE /api/saved-schemes/{id}`).
   */
  async getSavedSchemes(limit = 100) {
    const { data } = await apiClient.get('/api/saved-schemes', { params: { limit } });
    const list = Array.isArray(data) ? data : [];
    return list.map((item, idx) =>
      normalizeSourceToScheme(
        {
          savedId: item.id,
          scheme_name: item.schemeName,
          state: item.state,
          title: item.title,
          url: item.url,
          snippet: item.snippet,
          savedOn: item.savedOn,
        },
        idx
      )
    );
  },

  async saveScheme(scheme) {
    const body = {
      schemeName: scheme.scheme_name || scheme.title,
      ...(scheme.state && SUPPORTED_STATES.includes(scheme.state) ? { state: scheme.state } : {}),
      ...(scheme.title ? { title: scheme.title } : {}),
      ...(scheme.url && /^https?:\/\//i.test(scheme.url) ? { url: scheme.url } : {}),
      ...(scheme.snippet ? { snippet: scheme.snippet } : {}),
    };
    const { data } = await apiClient.post('/api/saved-schemes', body);
    return normalizeSourceToScheme({
      savedId: data.id,
      scheme_name: data.schemeName,
      state: data.state,
      title: data.title,
      url: data.url,
      snippet: data.snippet,
      savedOn: data.savedOn,
    });
  },

  async removeSavedScheme(savedBackendId) {
    await apiClient.delete(`/api/saved-schemes/${savedBackendId}`);
    return true;
  },
};

export function getLocalizedSchemeContent(scheme) {
  if (!scheme) return null;
  return {
    title: scheme.scheme_name || scheme.title || 'Untitled Scheme',
    department: scheme.state ? `${scheme.state} Government` : 'Government Scheme',
    shortDescription: scheme.snippet || '',
    benefitsSummary: scheme.verified_on ? `Verified: ${scheme.verified_on}` : '',
    isTranslated: true,
  };
}
