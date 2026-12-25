import { ApiClient } from './client';

export const adminApi = {
  async getDashboardMetrics() {
    return ApiClient.get('/admin/dashboard');
  },

  async getAuditLogs() {
    return ApiClient.get('/admin/audit-logs');
  },

  async updateUserStatus(userId: string, status: string) {
    return ApiClient.patch(`/admin/users/${userId}/status`, { status });
  },

  async updateEventStatus(eventId: string, status: string) {
    return ApiClient.patch(`/admin/events/${eventId}/status`, { status });
  },
};
