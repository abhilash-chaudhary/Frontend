import { INITIAL_NOTIFICATIONS } from '../data/mockNotifications';
import { simulateLatency } from './api';

const NOTIF_KEY_PREFIX = 'jansetu_notifs_';

function loadNotifications(userId = 'global') {
  try {
    const raw = localStorage.getItem(`${NOTIF_KEY_PREFIX}${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(`${NOTIF_KEY_PREFIX}${userId}`, JSON.stringify(INITIAL_NOTIFICATIONS));
  return INITIAL_NOTIFICATIONS;
}

function saveNotifications(userId = 'global', list) {
  localStorage.setItem(`${NOTIF_KEY_PREFIX}${userId}`, JSON.stringify(list));
}

export const notificationService = {
  async getAll(userId = 'global') {
    await simulateLatency(100);
    return loadNotifications(userId);
  },

  async markAsRead(userId = 'global', id) {
    const next = loadNotifications(userId).map((n) => (n.id === id ? { ...n, read: true } : n));
    saveNotifications(userId, next);
    return next;
  },

  async markAllRead(userId = 'global') {
    const next = loadNotifications(userId).map((n) => ({ ...n, read: true }));
    saveNotifications(userId, next);
    return next;
  },

  async remove(userId = 'global', id) {
    const next = loadNotifications(userId).filter((n) => n.id !== id);
    saveNotifications(userId, next);
    return next;
  },

  async broadcastAdminNotification({ type, customTitle, customMessage }) {
    await simulateLatency(180);
    const newItem = {
      id: `notif-${Date.now()}`,
      type: type || 'announcement',
      customTitle,
      customMessage,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const next = [newItem, ...loadNotifications('global')];
    saveNotifications('global', next);
    return newItem;
  },
};
