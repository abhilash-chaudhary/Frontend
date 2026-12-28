import {
  apiClient,
  normalizeSourceToScheme,
  SUPPORTED_STATES,
  toBackendLanguage,
} from './api';

/**
 * Conversational RAG assistant service backed by Spring Boot `POST /api/chat`.
 * Follows Minor-Project-Backend/docs/API.md strictly.
 */
export const assistantService = {
  async sendMessage({ query, lang = 'auto', state, schemeName, conversationId = null }) {
    const cleanQuery = (query || '').trim();
    const payload = {
      question: cleanQuery,
      language: toBackendLanguage(lang),
    };

    if (state && SUPPORTED_STATES.includes(state)) {
      payload.state = state;
    }

    if (schemeName && schemeName.trim()) {
      payload.scheme_name = schemeName.trim();
    }

    if (conversationId) {
      payload.conversationId = conversationId;
    }

    const { data } = await apiClient.post('/api/chat', payload);
    const sources = Array.isArray(data?.sources)
      ? data.sources.map((src, idx) => normalizeSourceToScheme(src, idx))
      : [];

    return {
      text: data?.answer || '',
      grounded: Boolean(data?.grounded),
      conversationId: data?.conversationId || conversationId,
      sources,
      recommendations: sources.slice(0, 4).map((s) => ({
        id: s.id,
        title: s.scheme_name,
        department: s.state || 'Government Scheme',
        benefitsSummary: s.snippet,
        url: s.url,
        scheme: s,
      })),
    };
  },
};
