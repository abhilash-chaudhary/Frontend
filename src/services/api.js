import axios from 'axios';

// Axios instance ready for future backend API integration.
// Set VITE_API_BASE_URL in .env when connecting to a live backend.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  // Render free-tier cold starts and RAG queries can take longer than 10s
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const sessionRaw = sessionStorage.getItem('jansetu_session');
  if (sessionRaw) {
    try {
      const session = JSON.parse(sessionRaw);
      if (session?.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch {
      // Ignore malformed session storage
    }
  }
  return config;
});

// Dedicated axios instance for the deployed RAG assistant service (when VITE_RAG_API_URL is set).
export const ragClient = axios.create({
  baseURL: import.meta.env.VITE_RAG_API_URL || import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const USE_MOCK_BACKEND = import.meta.env.VITE_USE_MOCK !== 'false';

export function simulateLatency(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
