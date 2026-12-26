import { EMPTY_PROFILE } from '../data/mockUsers';
import { simulateLatency } from './api';

const USERS_STORE_KEY = 'jansetu_demo_users_v1';

export const profileService = {
  async saveProfile(userId, updatedProfile) {
    await simulateLatency(200);
    const raw = localStorage.getItem(USERS_STORE_KEY);
    if (!raw) return updatedProfile;
    const users = JSON.parse(raw);
    const idx = users.findIndex((u) => u.userId === userId);
    if (idx === -1) return updatedProfile;

    const merged = {
      ...EMPTY_PROFILE,
      ...users[idx].profile,
      ...updatedProfile,
    };
    users[idx] = {
      ...users[idx],
      name: merged.personal?.fullName || users[idx].name,
      profile: merged,
    };
    localStorage.setItem(USERS_STORE_KEY, JSON.stringify(users));
    return merged;
  },
};
