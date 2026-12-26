import { ragClient, simulateLatency, USE_MOCK_BACKEND } from './api';
import { schemeService, getLocalizedSchemeContent } from './schemeService';

/**
 * Conversational RAG / AI scheme assistant service.
 *
 * - When VITE_USE_MOCK=true (default): returns mock scheme matches from the local catalog.
 * - When VITE_USE_MOCK=false: sends POST requests via `ragClient`
 *   (`${VITE_RAG_API_URL}/assistant/query`, falling back to `VITE_API_BASE_URL`)
 *   with `{ query, lang, history }` and normalizes the RAG response for the UI.
 *
 * Expected backend JSON response shape (flexible):
 * {
 *   answer: string,              // or `text` / `response` / `message`
 *   recommendations?: Array<{ id, title, department, benefitsSummary, requiredDocuments?, officialUrl? }>,
 *   sources?: Array<{ title?: string, url?: string, snippet?: string }>,
 *   includeDocuments?: boolean,
 * }
 */
export const assistantService = {
  async sendMessage({ query, lang = 'en', history = [] }) {
    if (!USE_MOCK_BACKEND) {
      const { data } = await ragClient.post('/assistant/query', {
        query,
        lang,
        history: history.map((m) => ({ role: m.role, content: m.text })),
      });

      return {
        text: data?.answer ?? data?.text ?? data?.response ?? data?.message ?? '',
        recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
        sources: Array.isArray(data?.sources) ? data.sources : [],
        includeDocuments: Boolean(data?.includeDocuments),
        disclaimerKey: 'assistant.disclaimer',
      };
    }

    await simulateLatency(420);
    const q = query.toLowerCase();
    const allSchemes = await schemeService.getAllSchemes();

    let matched = [];
    if (q.includes('student') || q.includes('scholarship') || q.includes('छात्र') || q.includes('शिक्षा') || q.includes('pragati') || q.includes('nsp')) {
      matched = allSchemes.filter((s) => s.category === 'education');
    } else if (q.includes('farmer') || q.includes('kisan') || q.includes('agriculture') || q.includes('किसान') || q.includes('crop')) {
      matched = allSchemes.filter((s) => s.category === 'agriculture');
    } else if (q.includes('women') || q.includes('mahila') || q.includes('girl') || q.includes('ladki') || q.includes('महिला')) {
      matched = allSchemes.filter((s) => s.category === 'women' || s.id === 'aicte-pragati');
    } else if (q.includes('business') || q.includes('loan') || q.includes('mudra') || q.includes('startup') || q.includes('उद्यम')) {
      matched = allSchemes.filter((s) => s.category === 'business' || s.category === 'employment');
    } else if (q.includes('health') || q.includes('hospital') || q.includes('ayushman') || q.includes('स्वास्थ्य')) {
      matched = allSchemes.filter((s) => s.category === 'healthcare');
    } else if (q.includes('house') || q.includes('awas') || q.includes('housing') || q.includes('आवास')) {
      matched = allSchemes.filter((s) => s.category === 'housing');
    } else if (q.includes('senior') || q.includes('pension') || q.includes('old age') || q.includes('पेंशन')) {
      matched = allSchemes.filter((s) => s.category === 'senior');
    } else {
      matched = allSchemes.filter((s) => s.featured).slice(0, 3);
    }

    const askDocuments = q.includes('document') || q.includes('कागजात') || q.includes('दस्तावेज़');
    const askHindi = q.includes('hindi') || q.includes('हिंदी') || q.includes('हिन्दी') || lang === 'hi';

    const recommendations = matched.slice(0, 3).map((s) => {
      const loc = getLocalizedSchemeContent(s, askHindi ? 'hi' : lang);
      return {
        id: s.id,
        title: loc.title,
        department: loc.department,
        benefitsSummary: loc.benefitsSummary,
        requiredDocuments: s.requiredDocuments,
        officialUrl: s.officialUrl,
      };
    });

    if (askHindi) {
      return {
        text: askDocuments
          ? 'प्रमुख सरकारी योजनाओं के लिए सामान्यतः ये दस्तावेज़ आवश्यक होते हैं (कृपया आधिकारिक पोर्टल पर अंतिम पुष्टि करें):'
          : 'आपके प्रश्न के आधार पर संबंधित सरकारी योजनाएं नीचे दी गई हैं। सटीक पात्रता जांच के लिए कृपया अपनी प्रोफ़ाइल पूरी करें:',
        recommendations,
        includeDocuments: askDocuments,
        disclaimerKey: 'assistant.disclaimer',
      };
    }

    return {
      text: askDocuments
        ? 'Here are the standard documents required for these schemes (always verify the final checklist on the official government portal):'
        : 'Based on your query, here are relevant government schemes from our verified catalog. Complete your profile for rule-based eligibility checks:',
      recommendations,
      includeDocuments: askDocuments,
      disclaimerKey: 'assistant.disclaimer',
    };
  },
};
