import { ApiClient } from './client';
import { ProjectSubmission } from '../types';
import { db } from '../db';

export const submissionsApi = {
  async getSubmissions(hackathonId?: string) {
    const qs = hackathonId ? `?hackathonId=${encodeURIComponent(hackathonId)}` : '';
    const res = await ApiClient.get<ProjectSubmission[]>(`/submissions${qs}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    return { success: true, data: db.getSubmissions(hackathonId) };
  },

  async getSubmissionById(id: string) {
    const res = await ApiClient.get<ProjectSubmission>(`/submissions/${id}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    const sub = db.getSubmissionById(id);
    return { success: !!sub, data: sub };
  },

  async createSubmission(data: any) {
    const res = await ApiClient.post<ProjectSubmission>('/submissions', data);
    if (res.success && res.data) {
      return res;
    }
    const sub = db.createSubmission(data);
    return { success: true, data: sub };
  },
};
