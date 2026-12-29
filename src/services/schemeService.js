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
    const key = item.schemeId ? `id:${item.schemeId}` : item.id || buildSchemeKey(item);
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

function calculateAgeFromDob(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 125 ? age : null;
}

function extractFilterValues(list, key) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      if (typeof item === 'string') return { value: item, label: item };
      const val = item?.[key] || item?.name || item?.value;
      const count = item?.schemes ?? item?.count;
      if (!val) return null;
      return {
        value: val,
        label: count !== undefined ? `${val} (${count})` : val,
      };
    })
    .filter(Boolean);
}

function buildRecommendProfile(user) {
  const profile = {};
  if (user?.state && SUPPORTED_STATES.includes(user.state)) {
    profile.state = user.state;
  }
  if (user?.gender) {
    const g = user.gender.trim().toLowerCase();
    if (g === 'female' || g === 'male') profile.gender = g;
  }
  const age = calculateAgeFromDob(user?.dateOfBirth);
  if (age !== null) {
    profile.age = age;
  }
  if (user?.annualFamilyIncome !== undefined && user?.annualFamilyIncome !== null && user?.annualFamilyIncome !== '') {
    const inc = Number(user.annualFamilyIncome);
    if (!Number.isNaN(inc) && inc >= 0) profile.annual_income = inc;
  }
  if (user?.socialCategory) {
    profile.category = user.socialCategory;
  }
  // Extra fields used by RAG for text matching
  if (user?.occupation) profile.occupation = user.occupation;
  if (user?.employmentStatus) profile.employment_status = user.employmentStatus;
  if (user?.educationStatus) profile.education_status = user.educationStatus;
  if (user?.farmer === true) profile.farmer = true;
  if (user?.cropsGrown) profile.crops_grown = user.cropsGrown;
  if (user?.hasDisability === true) profile.disability = true;
  if (user?.widowOrWidower === true) profile.widow = true;
  if (user?.bplCardHolder === true) profile.bpl = true;
  if (user?.skills) profile.skills = user.skills;
  if (user?.interests) profile.interests = user.interests;
  return profile;
}

export const schemeService = {
  /**
   * 1) GET /api/filters (backend proxy -> RAG GET /v1/filters)
   * Returns exact dropdown values for State, Category, Government Type, and Employment.
   */
  async getFilters() {
    try {
      const { data } = await apiClient.get('/api/filters');
      const states = extractFilterValues(data?.states, 'state');
      return {
        states:
          states.length > 0
            ? states
            : SUPPORTED_STATES.map((s) => ({ value: s, label: s })),
        categories: extractFilterValues(data?.categories, 'category'),
        govt_types: extractFilterValues(
          data?.govt_types || ['Central', 'State'],
          'govt_type'
        ),
        employments: extractFilterValues(data?.employments, 'employment'),
      };
    } catch {
      return {
        states: SUPPORTED_STATES.map((s) => ({ value: s, label: s })),
        categories: [],
        govt_types: [
          { value: 'Central', label: 'Central' },
          { value: 'State', label: 'State' },
        ],
        employments: [],
      };
    }
  },

  /**
   * 2) GET /api/schemes (backend proxy -> RAG GET /v1/schemes)
   * Returns all schemes (101) when no filters are supplied.
   * Falls back cleanly to POST /api/search if backend proxy is not yet deployed.
   */
  async browseSchemes({
    state,
    q,
    govt_type,
    category,
    employment,
    gender,
    max_income,
  } = {}) {
    const params = {};
    if (state) params.state = state;
    if (q && q.trim()) params.q = q.trim();
    if (govt_type) params.govt_type = govt_type;
    if (category) params.category = category;
    if (employment) params.employment = employment;
    if (gender) params.gender = gender.toLowerCase();
    if (max_income !== undefined && max_income !== null && max_income !== '') {
      const inc = Number(max_income);
      if (!Number.isNaN(inc) && inc >= 0) params.max_income = inc;
    }

    try {
      const { data } = await apiClient.get('/api/schemes', { params });
      const rawList = Array.isArray(data?.schemes)
        ? data.schemes
        : Array.isArray(data)
          ? data
          : [];
      const schemes = rawList.map((item, idx) => normalizeSourceToScheme(item, idx));
      return {
        total: typeof data?.total === 'number' ? data.total : schemes.length,
        schemes,
      };
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        const fallbackQuery =
          params.q ||
          [params.category, params.employment, 'government welfare scheme']
            .filter(Boolean)
            .join(' ');
        const fallbackList = await this.searchSchemes({
          query: fallbackQuery,
          state: params.state,
          top_k: 20,
        });
        return { total: fallbackList.length, schemes: fallbackList };
      }
      throw err;
    }
  },

  /**
   * 3) GET /api/schemes/{id} (backend proxy -> RAG GET /v1/schemes/{id})
   * Returns card fields + sections { about, benefit, eligibility, documents, how_to_apply, related, faq } + full_text.
   */
  async getSchemeDetails(id) {
    const { data } = await apiClient.get(`/api/schemes/${encodeURIComponent(id)}`);
    return normalizeSourceToScheme(data);
  },

  /**
   * 4) POST /api/recommend (backend proxy -> RAG POST /v1/recommend)
   * Returns { recommendations: [{ ...card, why, match, eligibility }] }
   * Falls back to POST /api/search if backend proxy is not yet deployed.
   */
  async getRecommendations({ user, top_k = 12 } = {}) {
    const profile = buildRecommendProfile(user);
    try {
      const { data } = await apiClient.post('/api/recommend', {
        profile,
        top_k: Math.min(30, Math.max(1, top_k)),
      });
      const raw = Array.isArray(data?.recommendations)
        ? data.recommendations
        : Array.isArray(data)
          ? data
          : [];
      return raw.map((item, idx) => normalizeSourceToScheme(item, idx));
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        return this.getRecommendedSchemes({ user, limit: top_k });
      }
      throw err;
    }
  },

  /**
   * Legacy semantic search endpoint (`POST /api/search`) with `/api/chat` fallback.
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

  async getRandomSchemes({ state, limit = 6 } = {}) {
    try {
      const { schemes } = await this.browseSchemes({ state: state || undefined });
      if (schemes.length > 0) {
        return shuffle(schemes).slice(0, limit);
      }
    } catch {
      // Fall back to semantic discovery search
    }
    const query = DISCOVERY_QUERIES[Math.floor(Math.random() * DISCOVERY_QUERIES.length)];
    const results = await this.searchSchemes({ query, state, top_k: Math.max(limit, 8) });
    return shuffle(results).slice(0, limit);
  },

  async getRecommendedSchemes({ user, limit = 12 } = {}) {
    const parts = [];
    if (user?.interests?.trim()) parts.push(user.interests.trim());
    if (user?.farmer === true) {
      parts.push('farmer agriculture kisan scheme');
      if (user?.cropsGrown?.trim()) parts.push(user.cropsGrown.trim());
    }
    if (user?.hasDisability === true) parts.push('disability divyang pension assistance scheme');
    if (user?.widowOrWidower === true) parts.push('widow pension assistance scheme');
    if (user?.singleParent === true) parts.push('single parent women family welfare scheme');
    if (user?.gender && /^female$/i.test(user.gender)) parts.push('women mahila welfare scheme');
    if (user?.educationStatus && /studying|enrolled|pursuing/i.test(user.educationStatus)) {
      parts.push('student scholarship education scheme');
    }
    if (user?.occupation?.trim()) parts.push(user.occupation.trim());
    if (user?.employmentStatus && /unemployed/i.test(user.employmentStatus)) {
      parts.push('unemployment allowance employment skill scheme');
    }
    if (user?.socialCategory && ['SC', 'ST', 'OBC', 'EWS'].includes(user.socialCategory.toUpperCase())) {
      parts.push(`${user.socialCategory} welfare scholarship scheme`);
    }
    if (user?.bplCardHolder === true) parts.push('BPL low income welfare housing health scheme');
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
      ...(scheme.summary || scheme.snippet
        ? { snippet: (scheme.summary || scheme.snippet).slice(0, 4900) }
        : {}),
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
    department: scheme.state ? `${scheme.state} Government` : 'Central Scheme',
    shortDescription: scheme.summary || scheme.snippet || '',
    benefitsSummary: scheme.benefit || '',
    isTranslated: true,
  };
}
