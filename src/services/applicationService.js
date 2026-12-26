import { simulateLatency } from './api';

const APPS_KEY_PREFIX = 'jansetu_apps_';

const DEFAULT_SAMPLE_APPS = [
  {
    id: 'app-101',
    schemeId: 'nsp-post-matric',
    schemeTitle: 'National Scholarship Portal — Post-Matric Scholarship Scheme',
    status: 'Under Review',
    referenceNumber: 'NSP-2026-MH-849201',
    appliedDate: '2026-11-18',
    notes: 'Submitted bonafide certificate to college nodal officer.',
    history: [
      { status: 'Applied', date: '2026-11-18', note: 'Application submitted on scholarships.gov.in' },
      { status: 'Under Review', date: '2026-11-26', note: 'Institute verification completed; forwarded to district desk.' },
    ],
  },
];

function loadApps(userId = 'guest') {
  try {
    const raw = localStorage.getItem(`${APPS_KEY_PREFIX}${userId}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  if (userId === 'JS-2026-1042') {
    localStorage.setItem(`${APPS_KEY_PREFIX}${userId}`, JSON.stringify(DEFAULT_SAMPLE_APPS));
    return DEFAULT_SAMPLE_APPS;
  }
  return [];
}

function saveApps(userId = 'guest', list) {
  localStorage.setItem(`${APPS_KEY_PREFIX}${userId}`, JSON.stringify(list));
}

export const applicationService = {
  async getApplications(userId) {
    await simulateLatency(120);
    return loadApps(userId);
  },

  async addApplication(userId, payload) {
    await simulateLatency(150);
    const list = loadApps(userId);
    const created = {
      id: `app-${Date.now()}`,
      schemeId: payload.schemeId,
      schemeTitle: payload.schemeTitle,
      status: payload.status || 'Applied',
      referenceNumber: payload.referenceNumber || '',
      appliedDate: payload.appliedDate || new Date().toISOString().slice(0, 10),
      notes: payload.notes || '',
      history: [
        {
          status: payload.status || 'Applied',
          date: payload.appliedDate || new Date().toISOString().slice(0, 10),
          note: payload.notes || 'Recorded in personal application tracker',
        },
      ],
    };
    const next = [created, ...list];
    saveApps(userId, next);
    return next;
  },

  async updateApplication(userId, appId, updates) {
    await simulateLatency(150);
    const list = loadApps(userId);
    const next = list.map((app) => {
      if (app.id !== appId) return app;
      const statusChanged = updates.status && updates.status !== app.status;
      const history = statusChanged
        ? [
            ...(app.history || []),
            {
              status: updates.status,
              date: new Date().toISOString().slice(0, 10),
              note: updates.notes || `Status updated to ${updates.status}`,
            },
          ]
        : app.history;
      return { ...app, ...updates, history };
    });
    saveApps(userId, next);
    return next;
  },

  async deleteApplication(userId, appId) {
    await simulateLatency(120);
    const next = loadApps(userId).filter((a) => a.id !== appId);
    saveApps(userId, next);
    return next;
  },
};
