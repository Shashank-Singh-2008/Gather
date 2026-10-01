import { ApiClient } from './client';
import { InAppNotification } from '../types';
import { db } from '../db';

export const notificationsApi = {
  async getNotifications() {
    const res = await ApiClient.get<InAppNotification[]>('/notifications');
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    return { success: true, data: db.getNotifications() };
  },

  async markAllRead() {
    const res = await ApiClient.patch('/notifications/mark-all-read');
    db.markNotificationsAsRead();
    return res;
  },
};
