import { ApiClient } from './client';
import { JudgeEvaluation } from '../types';
import { db } from '../db';

export const judgingApi = {
  async getEvaluations(submissionId?: string) {
    const qs = submissionId ? `?submissionId=${encodeURIComponent(submissionId)}` : '';
    const res = await ApiClient.get<JudgeEvaluation[]>(`/judging${qs}`);
    if (res.success && res.data) {
      return { success: true, data: res.data };
    }
    return { success: true, data: [] };
  },

  async submitEvaluation(data: any) {
    const res = await ApiClient.post<JudgeEvaluation>('/judging', data);
    if (res.success && res.data) {
      return res;
    }
    const evaluation = db.submitJudgeEvaluation(data);
    return { success: true, data: evaluation };
  },
};
