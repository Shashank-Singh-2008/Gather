import { ApiClient } from './client';
import { Hackathon, LeaderboardEntry } from '../types';
import { db } from '../db';

export const hackathonsApi = {
  async getHackathons() {
    const res = await ApiClient.get<Hackathon[]>('/hackathons');
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    return { success: true, data: db.getHackathons() };
  },

  async getHackathonById(idOrSlug: string) {
    const res = await ApiClient.get<Hackathon>(`/hackathons/${idOrSlug}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    const hack = db.getHackathonById(idOrSlug) || db.getHackathons()[0];
    return { success: !!hack, data: hack };
  },

  async getLeaderboard(hackathonId: string) {
    const res = await ApiClient.get<LeaderboardEntry[]>(`/hackathons/${hackathonId}/leaderboard`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    return { success: true, data: db.getLeaderboard(hackathonId) };
  },
};
