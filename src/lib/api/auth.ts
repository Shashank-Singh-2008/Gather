import { ApiClient } from './client';
import { UserRole } from '../types';
import { setSession, clearSession } from '../auth';

export const authApi = {
  async register(params: { name: string; email: string; password: string; role?: UserRole }) {
    const res = await ApiClient.post('/auth/register', params);
    if (res.success && res.data) {
      if (res.data.tokens?.accessToken) {
        ApiClient.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
      }
      setSession({
        name: res.data.user.name,
        email: res.data.user.email,
        role: res.data.user.role,
      });
    }
    return res;
  },

  async login(params: { email: string; password?: string; role?: UserRole; name?: string; isSocial?: boolean; provider?: string }) {
    const res = await ApiClient.post('/auth/login', params);
    if (res.success && res.data) {
      if (res.data.tokens?.accessToken) {
        ApiClient.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
      }
      setSession({
        name: res.data.user.name,
        email: res.data.user.email,
        role: res.data.user.role,
      });
    }
    return res;
  },

  async logout() {
    await ApiClient.post('/auth/logout');
    ApiClient.clearTokens();
    clearSession();
  },

  async getMe() {
    return ApiClient.get('/auth/me');
  },

  async forgotPassword(email: string) {
    return ApiClient.post<{ success: boolean; message: string; expiresInMinutes?: number }>('/auth/forgot-password', { email });
  },

  async verifyOtp(email: string, otp: string) {
    return ApiClient.post<{ success: boolean; message: string }>('/auth/verify-otp', { email, otp });
  },

  async resetPassword(params: { email: string; otp: string; newPassword: string }) {
    return ApiClient.post<{ success: boolean; message: string }>('/auth/reset-password', params);
  },
};
